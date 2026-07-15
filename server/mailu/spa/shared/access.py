
from functools import wraps
from urllib.parse import urlparse

import flask
import flask_login

from mailu.spa.shared.errors import AppError

def _require_authenticated():
    if not flask_login.current_user.is_authenticated:
        raise AppError(401, 'UNAUTHORIZED', 'Sesión requerida')

def authenticated(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        _require_authenticated()
        return func(*args, **kwargs)
    return wrapper

def global_admin(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        _require_authenticated()
        if not flask_login.current_user.global_admin:
            raise AppError(403, 'FORBIDDEN', 'Requiere administrador global')
        return func(*args, **kwargs)
    return wrapper

def _manager_domain_names():
    return {d.name for d in flask_login.current_user.manager_of}

def can_access_domain(domain_name):
    return (flask_login.current_user.global_admin
            or domain_name in _manager_domain_names())

def assert_can_access_domain(domain_name):
    if not can_access_domain(domain_name):
        raise AppError(403, 'FORBIDDEN', f'Sin acceso al dominio {domain_name}')

def assert_can_act_on_email(email):
    domain = email.split('@', 1)[1] if '@' in email else ''
    assert_can_access_domain(domain)

def filter_by_managed(items, key_domain):
    if flask_login.current_user.global_admin:
        return list(items)
    allowed = _manager_domain_names()
    return [it for it in items if key_domain(it) in allowed]

_SAFE_METHODS = {'GET', 'HEAD', 'OPTIONS'}

def _same_origin():
    origin = flask.request.headers.get('Origin') or flask.request.headers.get('Referer')
    if not origin:
        return flask.request.headers.get('X-Requested-With') == 'XMLHttpRequest'
    return urlparse(origin).netloc == flask.request.host

def csrf_protect(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        if flask.request.method not in _SAFE_METHODS:
            if flask.request.headers.get('X-Requested-With') != 'XMLHttpRequest':
                raise AppError(403, 'FORBIDDEN', 'Falta cabecera X-Requested-With')
            if not _same_origin():
                raise AppError(403, 'FORBIDDEN', 'Origen no permitido (CSRF)')
        return func(*args, **kwargs)
    return wrapper
