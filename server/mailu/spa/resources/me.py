
import datetime

import flask
import flask_login

from mailu import models
from mailu.spa.api import api, AppError, apply_writable, commit_no_content
from mailu.spa.access import authenticated, csrf_protect
from mailu.spa.serializers import iso, as_list, json_body, require

_WRITABLE = {
    'displayedName': 'displayed_name',
    'forwardEnabled': 'forward_enabled',
    'forwardDestination': 'forward_destination',
    'forwardKeep': 'forward_keep',
    'replyEnabled': 'reply_enabled',
    'replySubject': 'reply_subject',
    'replyBody': 'reply_body',
    'spamEnabled': 'spam_enabled',
    'spamThreshold': 'spam_threshold',
}

def _to_my_settings(u):
    return {
        'email': u.email,
        'displayedName': u.displayed_name,
        'forwardEnabled': u.forward_enabled,
        'forwardDestination': as_list(u.forward_destination),
        'forwardKeep': u.forward_keep,
        'replyEnabled': u.reply_enabled,
        'replySubject': u.reply_subject,
        'replyBody': u.reply_body,
        'replyStartdate': iso(u.reply_startdate),
        'replyEnddate': iso(u.reply_enddate),
        'spamEnabled': u.spam_enabled,
        'spamThreshold': u.spam_threshold,
        'quotaBytes': u.quota_bytes,
        'quotaBytesUsed': u.quota_bytes_used,
    }

def _parse_date(value):
    return datetime.date.fromisoformat(value) if value else None

@api.route('/me', methods=['GET'])
@authenticated
def me_get():
    return flask.jsonify(_to_my_settings(flask_login.current_user))

@api.route('/me', methods=['PATCH'])
@authenticated
@csrf_protect
def me_update():
    u = flask_login.current_user
    data = json_body()
    apply_writable(u, data, _WRITABLE)
    if 'replyStartdate' in data: u.reply_startdate = _parse_date(data['replyStartdate'])
    if 'replyEnddate' in data: u.reply_enddate = _parse_date(data['replyEnddate'])
    return commit_no_content()

@api.route('/me/password', methods=['POST'])
@authenticated
@csrf_protect
def me_password():
    u = flask_login.current_user
    data = json_body()
    require(data, 'currentPassword', 'newPassword')
    if not models.User.login(u.email, data['currentPassword']):
        raise AppError(403, 'FORBIDDEN', 'La contraseña actual es incorrecta')
    if len(data['newPassword']) < 8:
        raise AppError(400, 'VALIDATION', 'La nueva contraseña es demasiado corta')
    u.set_password(data['newPassword'], keep_sessions={flask.session.sid})
    u.change_pw_next_login = False
    return commit_no_content()
