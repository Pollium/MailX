
import flask

from mailu.spa.shared.errors import AppError

def iso(value):
    return value.isoformat() if value else None

def as_list(value):
    return list(value or [])

def json_body():
    return flask.request.get_json(silent=True) or {}

def require(data, *keys):
    missing = [k for k in keys if data.get(k) in (None, '')]
    if missing:
        raise AppError(400, 'VALIDATION',
                       'Faltan campos: ' + ', '.join(missing),
                       {k: 'requerido' for k in missing})
