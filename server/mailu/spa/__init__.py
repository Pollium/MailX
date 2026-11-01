
import os

import flask

spa = flask.Blueprint('spa', __name__)

_SPA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'static', 'spa')

@spa.route('/', defaults={'path': ''})
@spa.route('/<path:path>')
def serve_spa(path):
    full = os.path.normpath(os.path.join(_SPA_DIR, path))
    if path and full.startswith(_SPA_DIR) and os.path.isfile(full):
        resp = flask.send_from_directory(_SPA_DIR, path)
        resp.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        return resp
    index = os.path.join(_SPA_DIR, 'index.html')
    if not os.path.isfile(index):
        return flask.jsonify({'error': {'code': 'SPA_NOT_BUILT',
            'message': 'El SPA no está compilado (falta static/spa/index.html).'}}), 404
    resp = flask.make_response(flask.send_file(index))
    resp.headers['Cache-Control'] = 'no-cache'
    return resp

def register(app):
    from mailu.spa import api as spa_api
    from mailu.spa.bundle import AccountsSessionInterface

    # Varias cuentas por navegador: elige la sesión según X-Mailu-Account.
    app.session_interface = AccountsSessionInterface()

    spa_api.init_app_routes()

    app.register_blueprint(spa_api.api, url_prefix=app.config['WEB_API'])

    app.register_blueprint(spa, url_prefix=app.config.get('SPA_ROOT', '/admin'))
