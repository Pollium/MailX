
import flask

from mailu import models
from mailu.spa.api import (api, get_or_404, apply_writable,
                           check_unique, commit_no_content, commit_created,
                           domain_of, parse_email)
from mailu.spa.access import (authenticated, csrf_protect,
                              assert_can_act_on_email, filter_by_managed)
from mailu.spa.serializers import to_alias, json_body, require

_WRITABLE = {
    'destination': 'destination',
    'comment': 'comment',
    'wildcard': 'wildcard',
}

@api.route('/aliases', methods=['GET'])
@authenticated
def aliases_list():
    items = filter_by_managed(models.Alias.query.all(),
                              lambda a: domain_of(a.email))
    return flask.jsonify([to_alias(a) for a in items])

@api.route('/aliases/<email>', methods=['GET'])
@authenticated
def aliases_get(email):
    assert_can_act_on_email(email)
    return flask.jsonify(to_alias(get_or_404(models.Alias, email, 'Alias')))

@api.route('/aliases', methods=['POST'])
@authenticated
@csrf_protect
def aliases_create():
    data = json_body()
    require(data, 'email', 'destination')
    email = data['email']
    assert_can_act_on_email(email)
    check_unique(models.Alias, email, 'El alias')
    localpart, domain_name = parse_email(email)
    domain = get_or_404(models.Domain, domain_name, 'Dominio')
    models.db.session.add(models.Alias(
        localpart=localpart, domain=domain,
        destination=data['destination'],
        wildcard=data.get('wildcard', False),
        comment=data.get('comment'),
    ))
    return commit_created()

@api.route('/aliases/<email>', methods=['PATCH'])
@authenticated
@csrf_protect
def aliases_update(email):
    assert_can_act_on_email(email)
    apply_writable(get_or_404(models.Alias, email, 'Alias'), json_body(), _WRITABLE)
    return commit_no_content()

@api.route('/aliases/<email>', methods=['DELETE'])
@authenticated
@csrf_protect
def aliases_delete(email):
    assert_can_act_on_email(email)
    models.db.session.delete(get_or_404(models.Alias, email, 'Alias'))
    return commit_no_content()
