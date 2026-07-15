
import flask
import flask_login

from mailu import utils
from mailu.spa.api import AppError

def mail_user():
    if not flask_login.current_user.is_authenticated:
        raise AppError(401, 'UNAUTHORIZED', 'Sesión requerida')
    return flask_login.current_user.get_id()

def mail_password():
    token = flask.session.get('webmail_token')
    if not token:
        token = utils.gen_temp_token(mail_user(), flask.session)
    return token

def mail_settings():
    cfg = flask.current_app.config
    host = cfg.get('FRONT_ADDRESS', 'front')
    return {
        'host': host,
        'imap_port': int(cfg.get('WEBMAIL_IMAP_PORT', 10143)),
        'smtp_port': int(cfg.get('WEBMAIL_SMTP_PORT', 10025)),
    }
