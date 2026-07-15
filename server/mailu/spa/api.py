
import flask

from mailu.spa.shared.errors import AppError
# Re-export para compatibilidad: los recursos importan estos helpers desde mailu.spa.api.
from mailu.spa.shared.http import (  # noqa: F401
    get_or_404, apply_writable, check_unique, commit_no_content, commit_created,
    domain_of, parse_email,
)

api = flask.Blueprint('spa_api', __name__)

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
