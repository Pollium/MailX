
from mailu.spa.services import dns_check

def test_worst_status_picks_highest_severity():
    assert dns_check._worst_status([]) == 'ok'
    assert dns_check._worst_status([{'status': 'ok'}, {'status': 'ok'}]) == 'ok'
    assert dns_check._worst_status(
        [{'status': 'ok'}, {'status': 'mismatch'}]) == 'mismatch'
    assert dns_check._worst_status(
        [{'status': 'mismatch'}, {'status': 'missing'}]) == 'missing'
    assert dns_check._worst_status(
        [{'status': 'ok'}, {'status': 'error'}, {'status': 'missing'}]) == 'error'

def test_dns_summary_shape_and_rbac(client, make_user, make_domain, monkeypatch):
    fake = {
        'example.com': [{'status': 'ok'}],
        'roto.com': [{'status': 'ok'}, {'status': 'missing'}],
    }
    monkeypatch.setattr(
        dns_check, 'run_dns_check',
        lambda domain, *a, **k: fake.get(domain.name, []),
    )
    dns_check._summary_cache.clear()

    make_domain('example.com')
    make_domain('roto.com')
    make_user(localpart='admin', domain='example.com', global_admin=True,
              password='Admin12345')

    client.post('/api/auth/login',
                json={'email': 'admin@example.com', 'password': 'Admin12345'},
                headers={'X-Requested-With': 'XMLHttpRequest'})
    r = client.get('/api/domains/dns-summary',
                   headers={'X-Requested-With': 'XMLHttpRequest'})
    assert r.status_code == 200
    by_name = {row['name']: row['status'] for row in r.get_json()['data']}
    assert by_name['example.com'] == 'ok'
    assert by_name['roto.com'] == 'missing'

def test_dns_summary_requires_auth(app):
    fresh = app.test_client()
    r = fresh.get('/api/domains/dns-summary',
                  headers={'X-Requested-With': 'XMLHttpRequest'})
    assert r.status_code == 401
