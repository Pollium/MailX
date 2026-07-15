
import flask

from mailu import models
from mailu.spa.api import (api, AppError, get_or_404, commit_no_content,
                           commit_created)
from mailu.spa.access import authenticated, csrf_protect, assert_can_access_domain
from mailu.spa.serializers import json_body, require

@api.route('/domains/<domain>/managers', methods=['GET'])
@authenticated
def managers_list(domain):
    assert_can_access_domain(domain)
    d = get_or_404(models.Domain, domain, 'Dominio')
    return flask.jsonify([{'email': m.email} for m in d.managers])

@api.route('/domains/<domain>/managers', methods=['POST'])
@authenticated
@csrf_protect
def managers_add(domain):
    assert_can_access_domain(domain)
    d = get_or_404(models.Domain, domain, 'Dominio')
    data = json_body()
    require(data, 'email')
    user = get_or_404(models.User, data['email'], 'Usuario')
    if user in d.managers:
        raise AppError(409, 'CONFLICT', 'Ya es gestor de este dominio')
    d.managers.append(user)
    return commit_created()

@api.route('/domains/<domain>/managers/<email>', methods=['DELETE'])
@authenticated
@csrf_protect
def managers_remove(domain, email):
    assert_can_access_domain(domain)
    d = get_or_404(models.Domain, domain, 'Dominio')
    user = models.User.query.get(email)
    if not user or user not in d.managers:
        raise AppError(404, 'NOT_FOUND', 'No es gestor de este dominio')
    d.managers.remove(user)
    return commit_no_content()
