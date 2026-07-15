
import json
import re
import unicodedata

import flask
import redis as redis_lib

_client = None

def _redis():
    global _client
    if _client is None:
        cfg = flask.current_app.config
        addr = cfg.get('REDIS_ADDRESS', 'redis')
        db = int(cfg.get('WEBMAIL_TAGS_REDIS_DB', 4))
        _client = redis_lib.Redis(host=addr.split(':')[0],
                                  port=int(addr.split(':')[1]) if ':' in addr else 6379,
                                  db=db, decode_responses=True)
    return _client

def _key(email):
    return f'webmail:tags:{email.lower()}'

def name_to_keyword(name):
    slug = unicodedata.normalize('NFD', name.strip().lower())
    slug = ''.join(ch for ch in slug if unicodedata.category(ch) != 'Mn')
    slug = re.sub(r'[^a-z0-9]+', '_', slug)
    slug = slug.strip('_')
    return f'tag_{slug or "x"}'

def list_tags(email):
    raw = _redis().get(_key(email))
    if not raw:
        return []
    try:
        return json.loads(raw)
    except (ValueError, TypeError):
        return []

def add_tag(email, name, color):
    tags = list_tags(email)
    keyword = name_to_keyword(name)
    tag = {'keyword': keyword, 'name': name, 'color': color}
    if any(t['keyword'] == keyword for t in tags):
        tags = [tag if t['keyword'] == keyword else t for t in tags]
    else:
        tags.append(tag)
    _redis().set(_key(email), json.dumps(tags))
    return tag

def remove_tag(email, keyword):
    tags = [t for t in list_tags(email) if t['keyword'] != keyword]
    _redis().set(_key(email), json.dumps(tags))
