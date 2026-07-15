
import flask

from mailu import models
from mailu.spa.api import (api, get_or_404, apply_writable, check_unique,
                           commit_no_content, commit_created)
from mailu.spa.access import global_admin, csrf_protect
from mailu.spa.serializers import to_relay, json_body, require

_WRITABLE = {'smtp': 'smtp', 'comment': 'comment'}

@api.route('/relays', methods=['GET'])
@global_admin
def relays_list():
    return flask.jsonify([to_relay(r) for r in models.Relay.query.all()])

@api.route('/relays/<name>', methods=['GET'])
@global_admin
def relays_get(name):
    return flask.jsonify(to_relay(get_or_404(models.Relay, name, 'Relay')))

@api.route('/relays', methods=['POST'])
@global_admin
@csrf_protect
def relays_create():
    data = json_body()
    require(data, 'name')
    check_unique(models.Relay, data['name'], 'El relay')
    models.db.session.add(models.Relay(
        name=data['name'], smtp=data.get('smtp'), comment=data.get('comment')))
    return commit_created()

@api.route('/relays/<name>', methods=['PATCH'])
@global_admin
@csrf_protect
def relays_update(name):
    apply_writable(get_or_404(models.Relay, name, 'Relay'), json_body(), _WRITABLE)
    return commit_no_content()

@api.route('/relays/<name>', methods=['DELETE'])
@global_admin
@csrf_protect
def relays_delete(name):
    models.db.session.delete(get_or_404(models.Relay, name, 'Relay'))
    return commit_no_content()
