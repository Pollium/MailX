
import secrets

import flask

from mailu import models
from mailu.spa.api import (api, AppError, get_or_404, apply_writable,
                           commit_no_content, domain_of)
from mailu.spa.access import (authenticated, csrf_protect,
                              assert_can_act_on_email, filter_by_managed)
from mailu.spa.serializers import to_token, json_body, require

@api.route('/tokens', methods=['GET'])
@authenticated
def tokens_list():
    items = filter_by_managed(models.Token.query.all(),
                              lambda t: domain_of(t.user_email))
    return flask.jsonify([to_token(t) for t in items])

@api.route('/tokens/<int:token_id>', methods=['GET'])
@authenticated
def tokens_get(token_id):
    t = get_or_404(models.Token, token_id, 'Token')
    assert_can_act_on_email(t.user_email)
    return flask.jsonify(to_token(t))

@api.route('/tokens', methods=['POST'])
@authenticated
@csrf_protect
def tokens_create():
    data = json_body()
    require(data, 'email')
    email = data['email']
    assert_can_act_on_email(email)
    user = get_or_404(models.User, email, 'Usuario')
    secret = secrets.token_urlsafe()
    t = models.Token(user=user, comment=data.get('comment'),
                     ip=data.get('authorizedIps') or [])
    t.set_password(secret)
    models.db.session.add(t)
    models.db.session.commit()
    result = to_token(t)
    result['token'] = secret
    return flask.jsonify(result), 201

@api.route('/tokens/<int:token_id>', methods=['PATCH'])
@authenticated
@csrf_protect
def tokens_update(token_id):
    t = get_or_404(models.Token, token_id, 'Token')
    assert_can_act_on_email(t.user_email)
    data = json_body()
    apply_writable(t, data, {'comment': 'comment'})
    if 'authorizedIps' in data:
        t.ip = data['authorizedIps'] or []
    return commit_no_content()

@api.route('/tokens/<int:token_id>', methods=['DELETE'])
@authenticated
@csrf_protect
def tokens_delete(token_id):
    t = get_or_404(models.Token, token_id, 'Token')
    assert_can_act_on_email(t.user_email)
    models.db.session.delete(t)
    return commit_no_content()
