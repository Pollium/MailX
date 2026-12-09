
import urllib.parse

def _nginx_headers(user, password, protocol='imap', port='143'):
    return {
        'Client-Ip': '203.0.113.10',
        'Client-Port': '54321',
        'Auth-Method': 'plain',
        'Auth-User': urllib.parse.quote(user),
        'Auth-Pass': urllib.parse.quote(password),
        'Auth-Protocol': protocol,
        'Auth-Port': port,
    }

def test_internal_auth_email_ok(client, make_user):
    make_user(localpart='mailbox', password='Right1234', global_admin=False)
    r = client.get('/internal/auth/email',
                   headers=_nginx_headers('mailbox@example.com', 'Right1234'))
    assert r.status_code == 200
    assert r.headers.get('Auth-Status') == 'OK'
    assert r.headers.get('Auth-Server')
    assert r.headers.get('Auth-Port')

def test_internal_auth_email_wrong_password(client, make_user):
    make_user(localpart='mailbox2', password='Right1234', global_admin=False)
    r = client.get('/internal/auth/email',
                   headers=_nginx_headers('mailbox2@example.com', 'WRONG'))
    assert r.status_code == 200
    assert r.headers.get('Auth-Status') != 'OK'
    assert 'Auth-Status' in r.headers

def test_internal_auth_email_port25_no_auth(client):
    headers = _nginx_headers('x@example.com', 'y', protocol='smtp', port='25')
    r = client.get('/internal/auth/email', headers=headers)
    assert r.headers.get('Auth-Status') == 'AUTH not supported'
    assert r.headers.get('Auth-Error-Code') == '502 5.5.1'

def _login(client, email, password):
    return client.post('/api/auth/login', json={'email': email, 'password': password},
                       headers={'X-Requested-With': 'XMLHttpRequest'})

def test_spa_health_ok(client):
    r = client.get('/api/health')
    assert r.status_code == 200
    assert r.get_json() == {'data': {'status': 'ok'}}

def test_spa_login_me_flow(client, make_user):
    make_user(localpart='admin', password='Admin12345', global_admin=True)
    r = _login(client, 'admin@example.com', 'Admin12345')
    assert r.status_code == 200, r.get_data(as_text=True)
    body = r.get_json()['data']
    assert body['email'] == 'admin@example.com'
    assert body['role'] == 'global_admin'
    me = client.get('/api/auth/me', headers={'X-Requested-With': 'XMLHttpRequest'})
    assert me.status_code == 200
    assert me.get_json()['data']['email'] == 'admin@example.com'

def test_spa_login_bad_credentials(client, make_user):
    make_user(localpart='admin2', password='Admin12345')
    r = _login(client, 'admin2@example.com', 'nope')
    assert r.status_code == 401
    assert r.get_json() == {'error': 'Auth::WrongCredentials'}

def test_spa_requires_auth(app):
    fresh = app.test_client()
    r = fresh.get('/api/domains', headers={'X-Requested-With': 'XMLHttpRequest'})
    assert r.status_code == 401

def test_spa_csrf_blocks_mutation_without_header(client, make_user):
    make_user(localpart='admin3', password='Admin12345')
    _login(client, 'admin3@example.com', 'Admin12345')
    r = client.post('/api/domains', json={'name': 'nuevo.com'})
    assert r.status_code in (400, 403)
