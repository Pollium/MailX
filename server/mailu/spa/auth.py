
import hashlib

import flask
import flask_login

from mailu import models, utils
from mailu.core.sessions import MailuSession
from mailu.spa import bundle
from mailu.spa.api import api, AppError
from mailu.spa.access import authenticated, csrf_protect

def _log_id(email):
    return hashlib.sha256((email or '').lower().encode()).hexdigest()[:12]

def session_user_dict(user):
    domains = [d.name for d in user.get_managed_domains()]
    if user.global_admin:
        role = 'global_admin'
    elif domains:
        role = 'domain_manager'
    else:
        role = 'user'
    return {
        'email': user.email,
        'role': role,
        'managedDomains': [] if user.global_admin else domains,
        'mustChangePassword': bool(user.change_pw_next_login),
    }

def _client_ip():
    return flask.request.headers.get('X-Real-IP', flask.request.remote_addr)

@api.route('/auth/login', methods=['POST'])
@csrf_protect
def login():
    data = flask.request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip()
    password = data.get('password') or ''
    if not email or not password:
        raise AppError(400, 'VALIDATION', 'Email y contraseña son obligatorios')

    # Con el llavero, el login siempre abre una sesión nueva ("X-Mailu-Account: new")
    # y la guarda en la posición de esa cuenta (si ya estaba, la reemplaza) o en el
    # primer hueco libre.
    ctx = bundle.context()
    slot = None
    if ctx is not None:
        if ctx.slot is not None:
            raise AppError(400, 'VALIDATION', f'Usa {bundle.HEADER}: {bundle.NEW} para iniciar sesión')
        slot = ctx.bundle.slot_for(email)
        if slot is None:
            slot = ctx.bundle.free_slot()
        if slot is None:
            raise AppError(409, 'TOO_MANY_ACCOUNTS',
                           f'Puedes tener hasta {bundle.MAX_ACCOUNTS} cuentas abiertas a la vez')

    client_ip = _client_ip()
    device_cookie, device_user = utils.limiter.parse_device_cookie(
        flask.request.cookies.get('rate_limit'))
    if not utils.is_app_token(password):
        if email != device_user and utils.limiter.should_rate_limit_ip(client_ip):
            raise AppError(429, 'RATE_LIMIT', 'Demasiados intentos desde tu IP')
        if utils.limiter.should_rate_limit_user(email, client_ip, device_cookie, device_user):
            raise AppError(429, 'RATE_LIMIT', 'Demasiados intentos para este usuario')

    user = models.User.login(email, password)
    if not user:
        if models.User.get(email):
            utils.limiter.rate_limit_user(email, client_ip, device_cookie, device_user, password)
        else:
            utils.limiter.rate_limit_ip(client_ip, email)
        flask.current_app.logger.warning(
            f'SPA login failed from: {client_ip} user: {_log_id(email)}')
        raise AppError(401, 'UNAUTHORIZED', 'Email o contraseña incorrectos')

    flask.session.regenerate()
    flask_login.login_user(user)

    body = session_user_dict(user)
    if ctx is not None:
        if previous := ctx.bundle.open(slot):
            previous.destroy()
        ctx.target = slot
        body['slot'] = slot

    resp = flask.jsonify(body)
    resp.set_cookie('rate_limit', utils.limiter.device_cookie(email), max_age=31536000,
                    path=flask.url_for('spa_api.login'),
                    secure=flask.current_app.config['SESSION_COOKIE_SECURE'], httponly=True)
    flask.current_app.logger.info(
        f'SPA login from: {client_ip} user: {_log_id(email)}: success')
    return resp

@api.route('/auth/logout', methods=['POST'])
@csrf_protect
def logout():
    """Cierra la sesión. Con el llavero, en todas las cuentas de este navegador."""
    ctx = bundle.context()
    resp = flask.make_response('', 204)
    if ctx is not None:
        for slot in ctx.bundle.slots():
            if other := ctx.bundle.open(slot):
                other.destroy()
            ctx.bundle.remove(slot)
        app = flask.current_app
        name = app.config['SESSION_COOKIE_NAME']
        legacy = MailuSession(flask.request.cookies.get(name), app)
        if not legacy.new:
            legacy.destroy()
        resp.delete_cookie(name, domain=app.session_interface.get_cookie_domain(app),
                           path=app.session_interface.get_cookie_path(app))
    flask_login.logout_user()
    flask.session.destroy()
    return resp

@api.route('/auth/me', methods=['GET'])
@authenticated
def me():
    return flask.jsonify(session_user_dict(flask_login.current_user))

def _accounts():
    ctx = bundle.context()
    if ctx is None:
        raise AppError(400, 'VALIDATION', f'Falta la cabecera {bundle.HEADER}')
    return ctx

def _live_user(ctx, slot):
    """Usuario de una posición si su sesión sigue viva; None si caducó."""
    if slot == ctx.slot:
        user = flask_login.current_user
        return user if user.is_authenticated else None
    session = ctx.bundle.open(slot)
    if session is None:
        return None
    user = models.User.get(session['_user_id'])
    return user if user and user.enabled else None

@api.route('/auth/accounts', methods=['GET'])
def accounts_list():
    """Cuentas abiertas en este navegador, vivas o caducadas, por posición."""
    ctx = _accounts()
    out = []
    for slot in ctx.bundle.slots():
        user = _live_user(ctx, slot)
        out.append({
            'slot': slot,
            'email': ctx.bundle.entry(slot)['email'],
            'expired': user is None,
            'user': session_user_dict(user) if user else None,
        })
    return flask.jsonify({'accounts': out, 'max': bundle.MAX_ACCOUNTS})

@api.route('/auth/accounts/unread', methods=['GET'])
def accounts_unread():
    """No leídos de INBOX de cada cuenta viva (un STATUS por cuenta).

    Mantiene vivas las sesiones de las demás cuentas mientras el SPA esté abierto,
    igual que las peticiones normales mantienen viva la de la cuenta activa.
    """
    from mailu.spa.mail import creds
    from mailu.spa.mail import imap_client as imap

    ctx = _accounts()
    out = []
    for slot in ctx.bundle.slots():
        if slot == ctx.slot:
            if not flask_login.current_user.is_authenticated:
                continue
            email, password = creds.mail_user(), creds.mail_password()
        else:
            session = ctx.bundle.open(slot)
            if session is None:
                continue
            email = session['_user_id']
            password = session.get('webmail_token') or utils.gen_temp_token(email, session)
            session.save()
        try:
            unread = imap.inbox_unseen(email, password)
        except Exception as err:
            flask.current_app.logger.warning(
                f'SPA unread count failed for user: {_log_id(email)}: {err}')
            unread = None
        out.append({'slot': slot, 'unread': unread})
    return flask.jsonify({'unread': out})

@api.route('/auth/accounts/<int:slot>', methods=['DELETE'])
@csrf_protect
def accounts_remove(slot):
    """Cierra la sesión de una sola cuenta y libera su posición."""
    ctx = _accounts()
    if ctx.bundle.entry(slot) is None:
        raise AppError(404, 'NOT_FOUND', 'Esa cuenta no está abierta')
    if slot == ctx.slot:
        flask_login.logout_user()
        flask.session.destroy()
    elif other := ctx.bundle.open(slot):
        other.destroy()
    ctx.bundle.remove(slot)
    return flask.make_response('', 204)
