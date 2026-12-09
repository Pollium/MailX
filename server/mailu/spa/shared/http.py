
import flask

from mailu.spa.shared.errors import AppError

def get_or_404(model, pk):
    obj = model.query.get(pk)
    if obj is None:
        raise AppError(404, f'{model.__name__}::NotFound')
    return obj

def apply_writable(obj, data, mapping):
    for camel, attr in mapping.items():
        if camel in data:
            setattr(obj, attr, data[camel])

def check_unique(model, pk):
    if model.query.get(pk):
        raise AppError(409, f'{model.__name__}::Exists')

def domain_of(email):
    return email.split('@', 1)[1] if '@' in email else ''

def parse_email(email):
    try:
        localpart, domain_name = email.rsplit('@', 1)
    except ValueError:
        raise AppError(400, 'Request::ValidationFailed', {'email': 'no es válido'})
    return localpart, domain_name

def commit_no_content():
    from mailu import models
    models.db.session.commit()
    return flask.make_response('', 204)

def commit_created():
    from mailu import models
    models.db.session.commit()
    return flask.make_response('', 201)
