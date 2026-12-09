_XHR = {'X-Requested-With': 'XMLHttpRequest'}

def _as_manager(client, make_user, make_domain):
    from mailu import models

    make_user(localpart='jefa', password='Admin12345', global_admin=False)
    make_user(localpart='luis', password='Admin12345', global_admin=False)
    domain = make_domain('example.com')
    jefa = models.User.query.get('jefa@example.com')
    if jefa not in domain.managers:
        domain.managers.append(jefa)
        models.db.session.commit()
    client.post('/api/auth/login', json={'email': 'jefa@example.com', 'password': 'Admin12345'},
                headers=_XHR)

def test_manager_may_resend_the_current_global_admin_flag(client, make_user, make_domain):
    _as_manager(client, make_user, make_domain)
    r = client.patch('/api/users/luis@example.com', headers=_XHR,
                     json={'comment': 'contabilidad', 'globalAdmin': False})
    assert r.status_code == 204, r.get_data(as_text=True)

def test_manager_may_not_grant_global_admin(client, make_user, make_domain):
    _as_manager(client, make_user, make_domain)
    r = client.patch('/api/users/luis@example.com', headers=_XHR, json={'globalAdmin': True})
    assert r.status_code == 403
    assert r.get_json() == {'error': 'Access::Denied'}
