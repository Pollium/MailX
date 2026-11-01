
import re

from ._base import SPECIAL_USE, _LIST_RE, _imap, _quote

def list_folders():
    with _imap() as c:
        typ, data = c.list()
        folders = []
        for raw in data or []:
            m = _LIST_RE.match(raw if isinstance(raw, bytes) else raw.encode())
            if not m:
                continue
            flags = m.group('flags').decode(errors='replace')
            delim = m.group('delim').decode(errors='replace') or '/'
            name = m.group('name').decode(errors='replace').strip().strip('"')
            path = name
            special = None
            if path.upper() == 'INBOX':
                special = 'inbox'
            else:
                for su, label in SPECIAL_USE.items():
                    if su.lower() in flags.lower():
                        special = label
                        break
            unread = total = None
            try:
                st_typ, st = c.status(_quote(path), '(MESSAGES UNSEEN)')
                if st_typ == 'OK' and st and st[0]:
                    text = st[0].decode(errors='replace')
                    tm = re.search(r'MESSAGES (\d+)', text)
                    um = re.search(r'UNSEEN (\d+)', text)
                    total = int(tm.group(1)) if tm else None
                    unread = int(um.group(1)) if um else None
            except Exception:
                pass
            folders.append({
                'path': path, 'name': path.split(delim)[-1],
                'specialUse': special, 'unread': unread, 'total': total,
                'level': path.count(delim) if delim else 0,
            })
        return folders

def create_folder(name, parent=None):
    with _imap() as c:
        path = name
        if parent:
            typ, data = c.list()
            delim = '/'
            for raw in data or []:
                m = _LIST_RE.match(raw if isinstance(raw, bytes) else raw.encode())
                if m:
                    delim = m.group('delim').decode(errors='replace') or '/'
                    break
            path = f'{parent}{delim}{name}'
        c.create(_quote(path))

def delete_folder(path):
    with _imap() as c:
        c.delete(_quote(path))

def rename_folder(path, new_path):
    with _imap() as c:
        c.rename(_quote(path), _quote(new_path))

def inbox_unseen(user, password):
    """Mensajes sin leer en INBOX de otra cuenta (para la barra de cuentas)."""
    with _imap(user, password, timeout=5) as c:
        typ, st = c.status('INBOX', '(UNSEEN)')
        if typ != 'OK' or not st or not st[0]:
            return None
        m = re.search(r'UNSEEN (\d+)', st[0].decode(errors='replace'))
        return int(m.group(1)) if m else None
