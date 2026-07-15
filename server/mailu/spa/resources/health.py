
import json
import socket
import urllib.error
import urllib.request

import flask

from mailu import models
from mailu.spa.api import api
from mailu.spa.access import authenticated

_RSPAMD_BASE = 'http://antispam:11334'
_PROBE_TIMEOUT = 2.0

def _http_get(url, timeout=_PROBE_TIMEOUT):
    req = urllib.request.Request(url, method='GET')
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, resp.read()

def _probe_rspamd():
    for path in ('/stat', '/'):
        try:
            status, _ = _http_get(_RSPAMD_BASE + path)
            if status == 200:
                return {'name': 'rspamd', 'status': 'up'}
        except (urllib.error.URLError, socket.timeout, OSError, ValueError):
            continue
    return {'name': 'rspamd', 'status': 'down',
            'detail': 'sin respuesta del controlador en :11334'}

@api.route('/health/stats', methods=['GET'])
@authenticated
def health_stats():
    return flask.jsonify({
        'domains': models.Domain.query.count(),
        'users': models.User.query.count(),
        'usersDisabled': models.User.query.filter_by(enabled=False).count(),
        'aliases': models.Alias.query.count(),
        'relays': models.Relay.query.count(),
        'tokens': models.Token.query.count(),
        'fetches': models.Fetch.query.count(),
    })

@api.route('/health/services', methods=['GET'])
@authenticated
def health_services():
    services = [
        {'name': 'admin', 'status': 'up'},
        _probe_rspamd(),
    ]
    return flask.jsonify({'services': services})

@api.route('/health/rspamd', methods=['GET'])
@authenticated
def health_rspamd():
    try:
        status, body = _http_get(_RSPAMD_BASE + '/stat')
        if status != 200:
            return flask.jsonify({'available': False})
        raw = json.loads(body.decode('utf-8', errors='replace'))
    except (urllib.error.URLError, socket.timeout, OSError,
            ValueError, json.JSONDecodeError):
        return flask.jsonify({'available': False})

    if not isinstance(raw, dict):
        return flask.jsonify({'available': False})

    actions_raw = raw.get('actions') or {}
    actions = {}
    if isinstance(actions_raw, dict):
        for key in ('no action', 'reject', 'greylist', 'add header',
                    'rewrite subject', 'soft reject'):
            if key in actions_raw:
                norm = key.replace(' ', '_')
                actions[norm] = actions_raw[key]

    stats = {
        'scanned': raw.get('scanned'),
        'learned': raw.get('learned'),
        'actions': actions,
    }
    if 'uptime' in raw:
        stats['uptime'] = raw.get('uptime')
    if 'version' in raw:
        stats['version'] = raw.get('version')

    return flask.jsonify({'available': True, 'stats': stats})
