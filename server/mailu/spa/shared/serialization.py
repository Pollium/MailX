
import datetime

import flask

from mailu.spa.shared.errors import AppError

# Las columnas de fechas de la respuesta automática son NOT NULL: «sin fecha» se
# guarda como estos centinelas (defaults del modelo User). La API los expone como
# null y acepta null/'' para volver a ellos.
REPLY_START_UNSET = datetime.date(1900, 1, 1)
REPLY_END_UNSET = datetime.date(2999, 12, 31)

def reply_date_out(value, unset):
    return None if not value or value == unset else value.isoformat()

def reply_date_in(value, unset):
    if not value:
        return unset
    try:
        return datetime.date.fromisoformat(value)
    except (TypeError, ValueError):
        raise AppError(400, 'VALIDATION', 'Fecha inválida (YYYY-MM-DD)',
                       {'date': 'formato YYYY-MM-DD'})

def apply_reply_dates(user, data):
    if 'replyStartdate' in data:
        user.reply_startdate = reply_date_in(data['replyStartdate'], REPLY_START_UNSET)
    if 'replyEnddate' in data:
        user.reply_enddate = reply_date_in(data['replyEnddate'], REPLY_END_UNSET)

def reply_dates_out(user):
    return {
        'replyStartdate': reply_date_out(user.reply_startdate, REPLY_START_UNSET),
        'replyEnddate': reply_date_out(user.reply_enddate, REPLY_END_UNSET),
    }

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
