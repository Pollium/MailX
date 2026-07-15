
import flask
import flask_login
import flask_migrate

from werkzeug.middleware.proxy_fix import ProxyFix

login = flask_login.LoginManager()
login.login_view = "sso.login"

@login.unauthorized_handler
def handle_needs_login():
    return flask.redirect(
        flask.url_for('sso.login', url=flask.request.url)
    )

class PrefixMiddleware(object):
    def __init__(self):
        self.app = None

    def __call__(self, environ, start_response):
        return self.app(environ, start_response)

    def init_app(self, app):
        self.app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1)
        app.wsgi_app = self

proxy = PrefixMiddleware()

migrate = flask_migrate.Migrate()
