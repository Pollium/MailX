"""Varias cuentas abiertas en el mismo navegador.

Cada cuenta conserva su propia sesión de Mailu, sin cambios. Lo nuevo es un
llavero (``accounts-<id>`` en el almacén de sesiones) que guarda, por posición,
la clave de la sesión de cada cuenta y su email. El navegador solo lleva el id
del llavero en la cookie ``mailu_accounts`` y, en cada petición, la cabecera
``X-Mailu-Account: <posición>`` (o ``new`` para iniciar sesión en una cuenta más).

Por qué no varios usuarios en una sola sesión: ``verify_temp_token`` solo acepta
el token de IMAP si el ``_user_id`` de la sesión coincide con el email, y la clave
de cada sesión empieza por un hash del usuario que Mailu usa para borrar todas
sus sesiones cuando cambia la contraseña. Con una sesión por cuenta, las dos cosas
siguen funcionando sin tocarlas.

Las posiciones son estables: cerrar la sesión de una cuenta deja un hueco en vez
de mover las demás, para que una pestaña abierta en ``/mail/u/2`` no pase a
actuar en silencio como otra cuenta.
"""

import json
import secrets
from datetime import datetime, timedelta

import flask

from mailu.core.sessions import MailuSession, MailuSessionInterface

COOKIE = 'mailu_accounts'
HEADER = 'X-Mailu-Account'
NEW = 'new'
MAX_ACCOUNTS = 5
PREFIX = b'accounts-'

class Bundle:
    """Lista de ``{'key', 'email'}`` (o ``None`` si la posición está libre)."""

    def __init__(self, app, bid=None, entries=None):
        self.app = app
        self.id = bid
        self.entries = entries or []
        self.dirty = False

    @classmethod
    def load(cls, app, bid):
        if not bid or len(bid) > 64:
            return cls(app)
        try:
            raw = app.session_store.get(PREFIX + bid.encode())
            entries = json.loads(raw)
        except (KeyError, ValueError, TypeError):
            return cls(app)
        if not isinstance(entries, list):
            return cls(app)
        clean = [e if isinstance(e, dict) and e.get('key') and e.get('email') else None
                 for e in entries[:MAX_ACCOUNTS]]
        return cls(app, bid, clean)

    def entry(self, slot):
        if slot is None or not 0 <= slot < len(self.entries):
            return None
        return self.entries[slot]

    def key(self, slot):
        e = self.entry(slot)
        return e['key'].encode() if e else None

    def slots(self):
        return [i for i, e in enumerate(self.entries) if e]

    def slot_for(self, email):
        email = (email or '').lower()
        for i, e in enumerate(self.entries):
            if e and e['email'].lower() == email:
                return i
        return None

    def free_slot(self):
        for i, e in enumerate(self.entries):
            if e is None:
                return i
        return len(self.entries) if len(self.entries) < MAX_ACCOUNTS else None

    def set(self, slot, key, email):
        key = key.decode('ascii') if isinstance(key, bytes) else key
        while len(self.entries) <= slot:
            self.entries.append(None)
        new = {'key': key, 'email': email}
        if self.entries[slot] != new:
            self.entries[slot] = new
            self.dirty = True

    def remove(self, slot):
        if self.entry(slot) is not None:
            self.entries[slot] = None
            while self.entries and self.entries[-1] is None:
                self.entries.pop()
            self.dirty = True

    def open(self, slot):
        """Sesión viva de esa posición, o None si caducó o ya no es de esa cuenta."""
        e = self.entry(slot)
        if not e:
            return None
        session = MailuSession(e['key'], self.app)
        if session.new or (session.get('_user_id') or '').lower() != e['email'].lower():
            return None
        return session

    def persist(self, response):
        """Guarda el llavero si cambió y ajusta la cookie. Sin cuentas, lo borra."""
        if not self.dirty:
            return
        app = self.app
        cfg = app.config
        interface = app.session_interface
        cookie = dict(domain=interface.get_cookie_domain(app),
                      path=interface.get_cookie_path(app))
        if not self.slots():
            if self.id:
                app.session_store.delete(PREFIX + self.id.encode())
            response.delete_cookie(COOKIE, **cookie)
            self.dirty = False
            return
        if not self.id:
            self.id = secrets.token_urlsafe(24)
        lifetime = cfg['PERMANENT_SESSION_LIFETIME']
        app.session_store.put(PREFIX + self.id.encode(), json.dumps(self.entries), lifetime)
        response.set_cookie(
            COOKIE, self.id,
            expires=datetime.now() + timedelta(seconds=lifetime),
            httponly=True,
            secure=interface.get_cookie_secure(app),
            samesite='Strict',
            **cookie,
        )
        self.dirty = False

def _parse_slot(raw):
    if raw == NEW:
        return None
    if raw.isdigit() and int(raw) < MAX_ACCOUNTS:
        return int(raw)
    return -1

class AccountsSessionInterface(MailuSessionInterface):
    """Elige la sesión por ``X-Mailu-Account``. Sin cabecera, igual que Mailu."""

    def open_session(self, app, request):
        raw = request.headers.get(HEADER)
        if raw is None:
            return super().open_session(app, request)

        bundle = Bundle.load(app, request.cookies.get(COOKIE))
        if not bundle.slots():
            # Sesión iniciada antes del llavero: pasa a ser la posición 0.
            legacy = super().open_session(app, request)
            if not legacy.new and legacy.get('_user_id'):
                bundle.set(0, legacy.sid, legacy['_user_id'])

        slot = _parse_slot(raw)
        session = MailuSession(bundle.key(slot) if slot is not None else None, app)
        e = bundle.entry(slot)
        if not session.new and e and (session.get('_user_id') or '').lower() != e['email'].lower():
            session = MailuSession(None, app)
        session.accounts = AccountsContext(bundle, slot)
        return session

    def save_session(self, app, session, response):
        ctx = getattr(session, 'accounts', None)
        if ctx is None:
            return super().save_session(app, session, response)

        if not session:
            if session.modified:
                session.delete()
        else:
            if session.accessed:
                response.vary.add('Cookie')
            session.save()
            slot = ctx.target if ctx.target is not None else ctx.slot
            email = session.get('_user_id')
            if email and slot is not None and slot >= 0:
                ctx.bundle.set(slot, session.sid, email)
        ctx.bundle.persist(response)

class AccountsContext:

    def __init__(self, bundle, slot):
        self.bundle = bundle
        # None = "new" (iniciar sesión en otra cuenta); -1 = posición inválida.
        self.slot = slot
        # Posición donde guardar la sesión tras un login.
        self.target = None

def context():
    """Llavero de la petición actual (None si no viene la cabecera)."""
    return getattr(flask.session, 'accounts', None)
