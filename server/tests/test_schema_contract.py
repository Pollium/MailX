

FROZEN_SCHEMA = {
    'user': {
        'email', 'localpart', 'domain_name', 'password',
        'quota_bytes', 'quota_bytes_used', 'global_admin', 'enabled',
        'enable_imap', 'enable_pop', 'allow_spoofing',
        'forward_enabled', 'forward_destination', 'forward_keep',
        'reply_enabled', 'reply_subject', 'reply_body',
        'reply_startdate', 'reply_enddate', 'displayed_name',
        'spam_enabled', 'spam_mark_as_read', 'spam_threshold',
        'change_pw_next_login',
    },
    'domain': {
        'name', 'max_users', 'max_aliases', 'max_quota_bytes', 'signup_enabled',
    },
    'alias': {'email', 'localpart', 'domain_name', 'wildcard', 'destination'},
    'alternative': {'name', 'domain_name'},
    'relay': {'name', 'smtp'},
    'token': {'id', 'user_email', 'password', 'ip'},
    'fetch': {
        'id', 'user_email', 'protocol', 'host', 'port', 'tls',
        'username', 'password', 'keep', 'scan', 'folders', 'last_check', 'error',
    },
    'config': {'name', 'value'},
}

def test_table_names_frozen(app):
    from mailu import models
    tables = set(models.db.metadata.tables.keys())
    for table in FROZEN_SCHEMA:
        assert table in tables, f'Falta la tabla {table!r} (¿renombrada?)'
    assert 'manager' in models.Base.metadata.tables

def test_columns_frozen(app):
    from mailu import models
    md = models.db.metadata
    for table, expected_cols in FROZEN_SCHEMA.items():
        actual = set(md.tables[table].columns.keys())
        missing = expected_cols - actual
        assert not missing, f'Tabla {table!r}: faltan columnas {missing}'

def test_custom_types_roundtrip(app):
    from mailu import models
    dom = models.Domain.query.get('example.com') or models.Domain(name='example.com')
    models.db.session.add(dom)
    alias = models.Alias(localpart='team', domain=dom)
    alias.destination = ['a@example.com', 'b@example.com']
    models.db.session.add(alias)
    models.db.session.commit()
    reloaded = models.Alias.query.get(alias.email)
    assert list(reloaded.destination) == ['a@example.com', 'b@example.com']

def test_create_app_boots(app):
    rules = {r.rule for r in app.url_map.iter_rules()}
    assert any(r.startswith('/internal') for r in rules)
    assert any(r.startswith('/api') for r in rules)
    assert '/ping' in rules
