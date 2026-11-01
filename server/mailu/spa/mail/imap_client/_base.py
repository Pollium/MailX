
import imaplib
import re
import ssl
from contextlib import contextmanager
from email.header import decode_header, make_header
from email.utils import getaddresses

from mailu.spa.mail import creds

SPECIAL_USE = {
    '\\Inbox': 'inbox', '\\Sent': 'sent', '\\Drafts': 'drafts',
    '\\Trash': 'trash', '\\Junk': 'junk', '\\Archive': 'archive',
}

_LIST_RE = re.compile(rb'\((?P<flags>[^)]*)\) "(?P<delim>[^"]*)" (?P<name>.+)')

@contextmanager
def _imap(user=None, password=None, timeout=None):
    """Conexión IMAP como la cuenta de la sesión actual, o con las credenciales dadas."""
    s = creds.mail_settings()
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    client = imaplib.IMAP4(s['host'], s['imap_port'], timeout=timeout)
    try:
        client.starttls(ssl_context=ctx)
        client.login(user or creds.mail_user(), password or creds.mail_password())
        yield client
    finally:
        try:
            client.logout()
        except Exception:
            pass

def _decode(value):
    if value is None:
        return ''
    try:
        return str(make_header(decode_header(value)))
    except Exception:
        return str(value)

def _addresses(raw):
    if not raw:
        return []
    out = []
    for name, addr in getaddresses([raw]):
        if addr:
            out.append({'name': _decode(name) or None, 'address': addr})
    return out

def _quote(path):
    return '"%s"' % path.replace('"', '\\"')

def _keywords_from_flags(flags):
    return [f for f in flags if not f.startswith('\\')]

def _parse_flags(raw):
    m = re.search(rb'FLAGS \(([^)]*)\)', raw)
    if not m:
        return []
    return m.group(1).decode(errors='replace').split()
