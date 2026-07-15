
import os
import tempfile

import pytest

@pytest.fixture(scope='session')
def app():
    os.environ.setdefault('SECRET_KEY', 'test-secret-key')
    os.environ.setdefault('DOMAIN', 'example.com')
    os.environ.setdefault('HOSTNAMES', 'mail.example.com')
    os.environ.setdefault('HOSTNAME', 'mail.example.com')
    os.environ.setdefault('DB_FLAVOR', 'sqlite')
    os.environ.setdefault('SQLITE_DATABASE_FILE', tempfile.NamedTemporaryFile(suffix='.db', delete=False).name)
    os.environ.setdefault('MEMORY_SESSIONS', 'true')
    os.environ.setdefault('RATELIMIT_STORAGE_URL', 'memory://')
    os.environ.setdefault('SESSION_COOKIE_SECURE', 'false')
    os.environ.setdefault('CREDENTIAL_ROUNDS', '4')
    for _svc in ('IMAP_ADDRESS', 'SMTP_ADDRESS', 'FRONT_ADDRESS', 'ANTISPAM_ADDRESS',
                 'WEBMAIL_ADDRESS', 'ADMIN_ADDRESS', 'WEBDAV_ADDRESS', 'OLETOOLS_ADDRESS',
                 'REDIS_ADDRESS'):
        os.environ[_svc] = '127.0.0.1'

    from mailu import create_app, models

    application = create_app()
    application.config['TESTING'] = True

    with application.app_context():
        models.db.create_all()
        models.Base.metadata.create_all(bind=models.db.engine)
        yield application
        models.db.session.remove()
        models.Base.metadata.drop_all(bind=models.db.engine)
        models.db.drop_all()

@pytest.fixture(autouse=True)
def _app_context(app):
    ctx = app.app_context()
    ctx.push()
    yield
    ctx.pop()

@pytest.fixture()
def client(app):
    return app.test_client()

@pytest.fixture()
def make_domain(app):
    from mailu import models

    def _make(name='example.com'):
        dom = models.Domain.query.get(name)
        if not dom:
            dom = models.Domain(name=name)
            models.db.session.add(dom)
            models.db.session.commit()
        return dom

    return _make

@pytest.fixture()
def make_user(app, make_domain):
    from mailu import models

    def _make(localpart='admin', domain='example.com', password='secret123',
              global_admin=True, enabled=True):
        make_domain(domain)
        email = f'{localpart}@{domain}'
        user = models.User.query.get(email)
        if not user:
            user = models.User(localpart=localpart,
                               domain=models.Domain.query.get(domain))
            user.global_admin = global_admin
            user.enabled = enabled
            user.set_password(password)
            models.db.session.add(user)
            models.db.session.commit()
        return user

    return _make
