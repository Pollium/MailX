import flask
import flask_login

from mailu import models
from mailu.spa.api import (api, AppError, get_or_404, apply_writable,
                           check_unique, commit_no_content, commit_created,
                           domain_of, parse_email)
from mailu.spa.access import (authenticated, csrf_protect,
                              assert_can_act_on_email, filter_by_managed)
from mailu.spa.serializers import to_user, json_body, require
from mailu.spa.shared.serialization import apply_reply_dates

_WRITABLE = {
    'comment': 'comment',
    'quotaBytes': 'quota_bytes',
    'enabled': 'enabled',
    'changePwNextLogin': 'change_pw_next_login',
    'enableImap': 'enable_imap',
    'enablePop': 'enable_pop',
    'allowSpoofing': 'allow_spoofing',
    'forwardEnabled': 'forward_enabled',
    'forwardDestination': 'forward_destination',
    'forwardKeep': 'forward_keep',
    'replyEnabled': 'reply_enabled',
    'replySubject': 'reply_subject',
    'replyBody': 'reply_body',
    'displayedName': 'displayed_name',
    'spamEnabled': 'spam_enabled',
    'spamMarkAsRead': 'spam_mark_as_read',
    'spamThreshold': 'spam_threshold',
}

def _apply_user_writable(u, data):
    apply_writable(u, data, _WRITABLE)
    # El diálogo de admin envía las fechas de la respuesta automática; sin esto se
    # ignoraban en silencio (mismo tratamiento que PATCH /me).
    apply_reply_dates(u, data)
    if 'globalAdmin' in data:
        if not (flask_login.current_user.is_authenticated
                and flask_login.current_user.global_admin):
            raise AppError(403, 'FORBIDDEN',
                           'Solo un administrador global puede cambiar ese rol')
        u.global_admin = data['globalAdmin']

@api.route('/users', methods=['GET'])
@authenticated
def users_list():
    items = filter_by_managed(models.User.query.all(),
                              lambda u: domain_of(u.email))
    return flask.jsonify([to_user(u) for u in items])

@api.route('/users/<email>', methods=['GET'])
@authenticated
def users_get(email):
    assert_can_act_on_email(email)
    return flask.jsonify(to_user(get_or_404(models.User, email, 'Usuario')))

@api.route('/users', methods=['POST'])
@authenticated
@csrf_protect
def users_create():
    data = json_body()
    require(data, 'email', 'rawPassword')
    email = data['email']
    assert_can_act_on_email(email)
    check_unique(models.User, email, 'El usuario')
    localpart, domain_name = parse_email(email)
    domain = get_or_404(models.Domain, domain_name, 'Dominio')
    u = models.User(localpart=localpart, domain=domain)
    u.set_password(data['rawPassword'])
    _apply_user_writable(u, data)
    models.db.session.add(u)
    return commit_created()

@api.route('/users/<email>', methods=['PATCH'])
@authenticated
@csrf_protect
def users_update(email):
    assert_can_act_on_email(email)
    u = get_or_404(models.User, email, 'Usuario')
    data = json_body()
    if data.get('rawPassword'):
        u.set_password(data['rawPassword'])
    _apply_user_writable(u, data)
    return commit_no_content()

@api.route('/users/<email>', methods=['DELETE'])
@authenticated
@csrf_protect
def users_delete(email):
    assert_can_act_on_email(email)
    models.db.session.delete(get_or_404(models.User, email, 'Usuario'))
    return commit_no_content()
