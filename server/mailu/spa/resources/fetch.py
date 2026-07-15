
import flask
import flask_login

from mailu import models
from mailu.spa.api import (api, AppError, get_or_404, commit_no_content,
                           commit_created, domain_of)
from mailu.spa.access import (authenticated, csrf_protect,
                              assert_can_act_on_email, can_access_domain)
from mailu.spa.serializers import to_fetch, json_body, require

_PROTOCOLS = ('imap', 'pop3')

def _assert_can_act_on_fetch_owner(user_email):
    if flask_login.current_user.email == user_email:
        return
    assert_can_act_on_email(user_email)

def _validate_protocol(protocol):
    if protocol not in _PROTOCOLS:
        raise AppError(400, 'VALIDATION', 'Protocolo inválido',
                       {'protocol': 'debe ser imap o pop3'})

def _validate_port(port):
    try:
        port = int(port)
    except (TypeError, ValueError):
        raise AppError(400, 'VALIDATION', 'Puerto inválido',
                       {'port': 'debe ser un entero'})
    if not 1 <= port <= 65535:
        raise AppError(400, 'VALIDATION', 'Puerto fuera de rango',
                       {'port': 'debe estar entre 1 y 65535'})
    return port

@api.route('/fetch', methods=['GET'])
@authenticated
def fetch_list():
    user = flask_login.current_user
    if user.global_admin:
        items = models.Fetch.query.all()
    elif user.manager_of:
        items = [f for f in models.Fetch.query.all()
                 if f.user_email == user.email
                 or can_access_domain(domain_of(f.user_email))]
    else:
        items = list(user.fetches)
    return flask.jsonify([to_fetch(f) for f in items])

@api.route('/fetch/<int:fetch_id>', methods=['GET'])
@authenticated
def fetch_get(fetch_id):
    f = get_or_404(models.Fetch, fetch_id, 'Fetch')
    _assert_can_act_on_fetch_owner(f.user_email)
    return flask.jsonify(to_fetch(f))

@api.route('/fetch', methods=['POST'])
@authenticated
@csrf_protect
def fetch_create():
    data = json_body()
    require(data, 'userEmail', 'protocol', 'host', 'port', 'username', 'password')
    user_email = data['userEmail']
    _assert_can_act_on_fetch_owner(user_email)
    user = get_or_404(models.User, user_email, 'Usuario')
    _validate_protocol(data['protocol'])
    f = models.Fetch(user=user)
    f.protocol = data['protocol']
    f.host = data['host']
    f.port = _validate_port(data['port'])
    f.tls = bool(data.get('tls', False))
    f.username = data['username']
    f.password = data['password']
    f.keep = bool(data.get('keep', False))
    f.scan = bool(data.get('scan', False))
    if 'folders' in data:
        f.folders = data['folders'] or []
    models.db.session.add(f)
    return commit_created()

@api.route('/fetch/<int:fetch_id>', methods=['PATCH'])
@authenticated
@csrf_protect
def fetch_update(fetch_id):
    f = get_or_404(models.Fetch, fetch_id, 'Fetch')
    _assert_can_act_on_fetch_owner(f.user_email)
    data = json_body()
    if 'protocol' in data:
        _validate_protocol(data['protocol'])
        f.protocol = data['protocol']
    if 'host' in data: f.host = data['host']
    if 'port' in data: f.port = _validate_port(data['port'])
    if 'tls' in data: f.tls = bool(data['tls'])
    if 'username' in data: f.username = data['username']
    if data.get('password'):
        f.password = data['password']
    if 'keep' in data: f.keep = bool(data['keep'])
    if 'scan' in data: f.scan = bool(data['scan'])
    if 'folders' in data: f.folders = data['folders'] or []
    return commit_no_content()

@api.route('/fetch/<int:fetch_id>', methods=['DELETE'])
@authenticated
@csrf_protect
def fetch_delete(fetch_id):
    f = get_or_404(models.Fetch, fetch_id, 'Fetch')
    _assert_can_act_on_fetch_owner(f.user_email)
    models.db.session.delete(f)
    return commit_no_content()
