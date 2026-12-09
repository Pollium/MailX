_XHR = {'X-Requested-With': 'XMLHttpRequest'}

def test_users_patch_sets_and_clears_reply_dates(client, make_user):
    make_user(localpart='boss', password='Admin12345', global_admin=True)
    make_user(localpart='vacas', password='Admin12345', global_admin=False)
    client.post('/api/auth/login', json={'email': 'boss@example.com', 'password': 'Admin12345'},
                headers=_XHR)

    r = client.patch('/api/users/vacas@example.com', headers=_XHR,
                     json={'replyStartdate': '2026-08-01', 'replyEnddate': '2026-08-15'})
    assert r.status_code == 204, r.get_data(as_text=True)
    body = client.get('/api/users/vacas@example.com', headers=_XHR).get_json()['data']
    assert (body['replyStartdate'], body['replyEnddate']) == ('2026-08-01', '2026-08-15')

    r = client.patch('/api/users/vacas@example.com', headers=_XHR,
                     json={'replyStartdate': None, 'replyEnddate': None})
    assert r.status_code == 204
    body = client.get('/api/users/vacas@example.com', headers=_XHR).get_json()['data']
    assert (body['replyStartdate'], body['replyEnddate']) == (None, None)
