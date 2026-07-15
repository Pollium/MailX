
import flask

api = flask.Blueprint('spa_api', __name__)

class AppError(Exception):

    def __init__(self, http_status, code, message, fields=None):
        super().__init__(message)
        self.http_status = http_status
        self.code = code
        self.message = message
        self.fields = fields

@api.errorhandler(AppError)
def _handle_app_error(err):
    body = {'error': {'code': err.code, 'message': err.message}}
    if err.fields:
        body['error']['fields'] = err.fields
    return flask.jsonify(body), err.http_status

@api.errorhandler(404)
def _handle_404(_err):
    return flask.jsonify({'error': {'code': 'NOT_FOUND', 'message': 'No encontrado'}}), 404

@api.errorhandler(Exception)
def _handle_unexpected(err):
    flask.current_app.logger.exception('Error no controlado en /api: %s', err)
    return flask.jsonify({'error': {'code': 'UNKNOWN', 'message': 'Error interno'}}), 500

def get_or_404(model, pk, label=None):
    obj = model.query.get(pk)
    if obj is None:
        raise AppError(404, 'NOT_FOUND', f'{label or model.__name__} {pk} no existe')
    return obj

def apply_writable(obj, data, mapping):
    for camel, attr in mapping.items():
        if camel in data:
            setattr(obj, attr, data[camel])

def check_unique(model, pk, label):
    if model.query.get(pk):
        raise AppError(409, 'CONFLICT', f'{label} {pk} ya existe')

def domain_of(email):
    return email.split('@', 1)[1] if '@' in email else ''

def parse_email(email):
    try:
        localpart, domain_name = email.rsplit('@', 1)
    except ValueError:
        raise AppError(400, 'VALIDATION', 'Email inválido')
    return localpart, domain_name

def commit_no_content():
    from mailu import models
    models.db.session.commit()
    return flask.make_response('', 204)

def commit_created():
    from mailu import models
    models.db.session.commit()
    return flask.make_response('', 201)

@api.route('/health')
def health():
    return flask.jsonify({'status': 'ok'})

def init_app_routes():
    from mailu.spa import auth  # noqa: F401  (/auth/*)
    from mailu.spa.resources import (  # noqa: F401
        domains, users, aliases, alternatives, relays, tokens, managers, me,
        fetch, health,
    )
    from mailu.spa.mail import routes as mail_routes  # noqa: F401  (/mail/*)
