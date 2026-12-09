import pytest

XHR = {'X-Requested-With': 'XMLHttpRequest'}

def _h(slot):
    return {**XHR, 'X-Mailu-Account': str(slot)}

def _login(client, email, password='Secret12345', slot='new'):
    return client.post('/api/auth/login', json={'email': email, 'password': password},
                       headers=_h(slot))

def _me(client, slot):
    return client.get('/api/auth/me', headers=_h(slot))

def _accounts(client):
    r = client.get('/api/auth/accounts', headers=_h('new'))
    assert r.status_code == 200, r.get_data(as_text=True)
    return r.get_json()['data']['accounts']

@pytest.fixture()
def users(make_user):
    for name in ('ana', 'bea', 'cris', 'dani', 'eva', 'fran'):
        make_user(localpart=name, password='Secret12345', global_admin=False)

@pytest.fixture()
def client(app):
    """Cliente nuevo en cada test que no arrastra el usuario de la petición anterior.

    conftest mantiene un contexto de aplicación abierto durante toda la sesión, así
    que las peticiones comparten `g`, donde flask_login guarda el usuario cargado.
    En producción cada petición tiene su propio contexto; aquí se limpia a mano.
    """
    import flask

    class Client(type(app.test_client())):
        def open(self, *args, **kwargs):
            flask.g.pop('_login_user', None)
            return super().open(*args, **kwargs)

    return Client(app, app.response_class, use_cookies=True)

def test_add_accounts_keeps_each_session(client, users):
    r = _login(client, 'ana@example.com')
    assert r.status_code == 200
    assert r.get_json()['data']['slot'] == 0
    assert client.get_cookie('mailu_accounts') is not None

    r = _login(client, 'bea@example.com')
    assert r.get_json()['data']['slot'] == 1

    assert _me(client, 0).get_json()['data']['email'] == 'ana@example.com'
    assert _me(client, 1).get_json()['data']['email'] == 'bea@example.com'
    assert _me(client, 2).status_code == 401

    listed = _accounts(client)
    assert [(a['slot'], a['email'], a['expired']) for a in listed] == [
        (0, 'ana@example.com', False), (1, 'bea@example.com', False)]
    assert listed[0]['user']['role'] == 'user'

def test_login_requires_new_slot(client, users):
    _login(client, 'ana@example.com')
    r = _login(client, 'bea@example.com', slot=0)
    assert r.status_code == 400
    assert _me(client, 0).get_json()['data']['email'] == 'ana@example.com'

def test_remove_one_leaves_a_stable_hole(client, users):
    _login(client, 'ana@example.com')
    _login(client, 'bea@example.com')
    _login(client, 'cris@example.com')

    r = client.delete('/api/auth/accounts/0', headers=_h(1))
    assert r.status_code == 204
    assert _me(client, 0).status_code == 401
    # Las demás no cambian de posición.
    assert _me(client, 1).get_json()['data']['email'] == 'bea@example.com'
    assert _me(client, 2).get_json()['data']['email'] == 'cris@example.com'
    assert [a['slot'] for a in _accounts(client)] == [1, 2]

    # La siguiente cuenta ocupa el hueco.
    assert _login(client, 'dani@example.com').get_json()['data']['slot'] == 0

def test_remove_the_active_account(client, users):
    _login(client, 'ana@example.com')
    _login(client, 'bea@example.com')
    assert client.delete('/api/auth/accounts/1', headers=_h(1)).status_code == 204
    assert _me(client, 1).status_code == 401
    assert _me(client, 0).get_json()['data']['email'] == 'ana@example.com'
    assert client.delete('/api/auth/accounts/1', headers=_h(0)).status_code == 404

def test_relogin_reuses_the_slot_of_that_account(client, users):
    _login(client, 'ana@example.com')
    _login(client, 'bea@example.com')
    assert _login(client, 'ANA@example.com').get_json()['data']['slot'] == 0
    assert len(_accounts(client)) == 2

def test_no_limit_on_open_accounts(client, users):
    names = ('ana', 'bea', 'cris', 'dani', 'eva', 'fran')
    for slot, name in enumerate(names):
        assert _login(client, f'{name}@example.com').get_json()['data']['slot'] == slot
    assert len(_accounts(client)) == len(names)
    assert _me(client, 5).get_json()['data']['email'] == 'fran@example.com'

def test_expired_session_only_affects_its_account(app, client, users):
    from mailu.core.sessions import MailuSessionExtension

    _login(client, 'ana@example.com')
    _login(client, 'bea@example.com')
    # Lo que hace Mailu al cambiar la contraseña de bea.
    MailuSessionExtension.prune_sessions('bea@example.com', app=app)

    assert _me(client, 1).status_code == 401
    assert _me(client, 0).get_json()['data']['email'] == 'ana@example.com'
    listed = _accounts(client)
    assert [(a['email'], a['expired']) for a in listed] == [
        ('ana@example.com', False), ('bea@example.com', True)]
    assert listed[1]['user'] is None

    # Volver a entrar la deja en su misma posición.
    assert _login(client, 'bea@example.com').get_json()['data']['slot'] == 1
    assert _me(client, 1).get_json()['data']['email'] == 'bea@example.com'

def test_wrong_password_does_not_touch_the_bundle(client, users):
    _login(client, 'ana@example.com')
    assert _login(client, 'bea@example.com', password='nope').status_code == 401
    assert [a['email'] for a in _accounts(client)] == ['ana@example.com']

def test_logout_closes_every_account(client, users):
    _login(client, 'ana@example.com')
    _login(client, 'bea@example.com')
    r = client.post('/api/auth/logout', headers=_h(0))
    assert r.status_code == 204
    assert _me(client, 0).status_code == 401
    assert _me(client, 1).status_code == 401
    assert _accounts(client) == []
    assert client.get_cookie('mailu_accounts') is None

def test_session_from_before_the_bundle_becomes_slot_zero(client, users):
    r = client.post('/api/auth/login', json={'email': 'ana@example.com', 'password': 'Secret12345'},
                    headers=XHR)
    assert r.status_code == 200
    assert 'slot' not in r.get_json()['data']

    listed = _accounts(client)
    assert [(a['slot'], a['email'], a['expired']) for a in listed] == [(0, 'ana@example.com', False)]
    assert _me(client, 0).get_json()['data']['email'] == 'ana@example.com'
    assert _login(client, 'bea@example.com').get_json()['data']['slot'] == 1

def test_requests_without_header_keep_the_classic_session(client, users):
    client.post('/api/auth/login', json={'email': 'ana@example.com', 'password': 'Secret12345'},
                headers=XHR)
    assert client.get('/api/auth/me', headers=XHR).get_json()['data']['email'] == 'ana@example.com'

def test_bundle_entry_pointing_to_another_user_is_ignored(app, client, users):
    import json
    from mailu.spa.bundle import PREFIX

    _login(client, 'ana@example.com')
    _login(client, 'bea@example.com')
    bid = client.get_cookie('mailu_accounts').value
    store = app.session_store
    entries = json.loads(store.get(PREFIX + bid.encode()))
    entries[0]['key'] = entries[1]['key']
    store.put(PREFIX + bid.encode(), json.dumps(entries))

    assert _me(client, 0).status_code == 401
    assert _me(client, 1).get_json()['data']['email'] == 'bea@example.com'

def test_cleanup_keeps_the_bundle(app, client, users):
    from mailu.core.sessions import MailuSessionExtension
    from mailu.spa.bundle import PREFIX

    _login(client, 'ana@example.com')
    bid = client.get_cookie('mailu_accounts').value
    MailuSessionExtension.cleanup_sessions(app)
    assert app.session_store.get(PREFIX + bid.encode())

def test_accounts_endpoints_need_the_header(client, users):
    assert client.get('/api/auth/accounts', headers=XHR).status_code == 400

def test_unread_skips_expired_and_survives_imap_errors(app, client, users, monkeypatch):
    from mailu.core.sessions import MailuSessionExtension
    from mailu.spa.mail import imap_client

    seen = []

    def fake(user, password):
        seen.append((user, password))
        if user == 'cris@example.com':
            raise OSError('imap down')
        return 3

    monkeypatch.setattr(imap_client, 'inbox_unseen', fake)
    for name in ('ana', 'bea', 'cris'):
        _login(client, f'{name}@example.com')
    MailuSessionExtension.prune_sessions('bea@example.com', app=app)

    r = client.get('/api/auth/accounts/unread', headers=_h(0))
    assert r.status_code == 200
    assert r.get_json()['data']['unread'] == [{'slot': 0, 'unread': 3}, {'slot': 2, 'unread': None}]
    assert [u for u, _ in seen] == ['ana@example.com', 'cris@example.com']
    assert all(p.startswith('token-') for _, p in seen)

    # El token generado para la otra cuenta vale para su sesión (como pide el front de Mailu).
    from mailu import utils
    assert utils.verify_temp_token('cris@example.com', seen[1][1])
