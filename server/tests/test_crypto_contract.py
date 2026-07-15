

def test_password_roundtrip(make_user):
    user = make_user(localpart='alice', password='Sup3rSecret!')
    assert user.check_password('Sup3rSecret!')
    assert not user.check_password('wrong')

def test_default_hash_scheme_is_bcrypt_sha256(make_user):
    user = make_user(localpart='bob', password='whatever123')
    assert user.password.startswith('$bcrypt-sha256$'), user.password[:20]

def test_verifies_preexisting_bcrypt_sha256_hash(app):
    from mailu import models
    dom = models.Domain.query.get('example.com') or models.Domain(name='example.com')
    models.db.session.add(dom)
    legacy = models.User(localpart='legacy', domain=dom)
    legacy.password = models.User.get_password_context().hash('password123')
    models.db.session.add(legacy)
    models.db.session.commit()
    assert legacy.check_password('password123')
    assert legacy.password.startswith('$bcrypt-sha256$')

def test_temp_token_format(app, make_user):
    from mailu import utils
    user = make_user(localpart='carol')
    with app.test_request_context():
        import flask
        flask.session['_user_id'] = user.email
        token = utils.gen_temp_token(user.email, flask.session)
    assert token.startswith('token-'), token
