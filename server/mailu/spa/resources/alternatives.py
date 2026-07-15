
import flask

from mailu import models
from mailu.spa.api import (api, get_or_404, check_unique,
                           commit_no_content, commit_created)
from mailu.spa.access import (authenticated, global_admin, csrf_protect,
                              filter_by_managed)
from mailu.spa.serializers import to_alternative, json_body, require

@api.route('/alternatives', methods=['GET'])
@authenticated
def alternatives_list():
    items = filter_by_managed(models.Alternative.query.all(),
                              lambda a: a.domain_name)
    return flask.jsonify([to_alternative(a) for a in items])

@api.route('/alternatives', methods=['POST'])
@global_admin
@csrf_protect
def alternatives_create():
    data = json_body()
    require(data, 'name', 'domain')
    check_unique(models.Alternative, data['name'], 'La alternativa')
    domain = get_or_404(models.Domain, data['domain'], 'Dominio')
    models.db.session.add(models.Alternative(name=data['name'], domain=domain))
    return commit_created()

@api.route('/alternatives/<name>', methods=['DELETE'])
@global_admin
@csrf_protect
def alternatives_delete(name):
    models.db.session.delete(get_or_404(models.Alternative, name, 'Alternativa'))
    return commit_no_content()
