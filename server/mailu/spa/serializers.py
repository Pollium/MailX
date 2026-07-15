
import flask

from mailu.spa.api import AppError

def iso(value):
    return value.isoformat() if value else None

def as_list(value):
    return list(value or [])

def to_domain(d):
    return {
        'name': d.name,
        'comment': d.comment,
        'maxUsers': d.max_users,
        'maxAliases': d.max_aliases,
        'maxQuotaBytes': d.max_quota_bytes,
        'signupEnabled': d.signup_enabled,
        'alternatives': [a.name for a in d.alternatives],
        'managers': [m.email for m in d.managers],
        'dns': {
            'mx': d.dns_mx,
            'spf': d.dns_spf,
            'dkim': d.dns_dkim,
            'dmarc': d.dns_dmarc,
            'dmarcReport': d.dns_dmarc_report,
            'tlsa': d.dns_tlsa,
            'autoconfig': d.dns_autoconfig,
        },
    }

def to_user(u):
    return {
        'email': u.email,
        'comment': u.comment,
        'quotaBytes': u.quota_bytes,
        'quotaBytesUsed': u.quota_bytes_used,
        'globalAdmin': u.global_admin,
        'enabled': u.enabled,
        'changePwNextLogin': u.change_pw_next_login,
        'enableImap': u.enable_imap,
        'enablePop': u.enable_pop,
        'allowSpoofing': u.allow_spoofing,
        'forwardEnabled': u.forward_enabled,
        'forwardDestination': as_list(u.forward_destination),
        'forwardKeep': u.forward_keep,
        'replyEnabled': u.reply_enabled,
        'replySubject': u.reply_subject,
        'replyBody': u.reply_body,
        'replyStartdate': iso(u.reply_startdate),
        'replyEnddate': iso(u.reply_enddate),
        'displayedName': u.displayed_name,
        'spamEnabled': u.spam_enabled,
        'spamMarkAsRead': u.spam_mark_as_read,
        'spamThreshold': u.spam_threshold,
    }

def to_alias(a):
    return {
        'email': a.email,
        'destination': as_list(a.destination),
        'comment': a.comment,
        'wildcard': a.wildcard,
    }

def to_alternative(a):
    return {'name': a.name, 'domain': a.domain_name}

def to_relay(r):
    return {'name': r.name, 'smtp': r.smtp, 'comment': r.comment}

def to_token(t):
    return {
        'id': t.id,
        'email': t.user_email,
        'comment': t.comment,
        'authorizedIps': as_list(t.ip),
        'createdAt': iso(t.created_at),
        'updatedAt': iso(t.updated_at),
    }

def to_fetch(f):
    return {
        'id': f.id,
        'userEmail': f.user_email,
        'protocol': f.protocol,
        'host': f.host,
        'port': f.port,
        'tls': f.tls,
        'username': f.username,
        'keep': f.keep,
        'scan': f.scan,
        'folders': as_list(f.folders),
        'lastCheck': iso(f.last_check),
        'error': f.error,
    }

def json_body():
    return flask.request.get_json(silent=True) or {}

def require(data, *keys):
    missing = [k for k in keys if data.get(k) in (None, '')]
    if missing:
        raise AppError(400, 'VALIDATION',
                       'Faltan campos: ' + ', '.join(missing),
                       {k: 'requerido' for k in missing})
