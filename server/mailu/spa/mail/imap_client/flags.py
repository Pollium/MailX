
from ._base import _imap, _keywords_from_flags, _parse_flags, _quote

def set_flag(folder, uid, flag, value):
    with _imap() as c:
        c.select(_quote(folder))
        op = '+FLAGS' if value else '-FLAGS'
        c.uid('STORE', str(uid), op, '(%s)' % flag)

def set_keywords(folder, uid, desired):
    with _imap() as c:
        c.select(_quote(folder))
        typ, data = c.uid('FETCH', str(uid), '(FLAGS)')
        current = _keywords_from_flags(_parse_flags(data[0]) if typ == 'OK' and data else [])
        to_add = [k for k in desired if k not in current]
        to_remove = [k for k in current if k not in desired]
        if to_add:
            c.uid('STORE', str(uid), '+FLAGS', '(%s)' % ' '.join(to_add))
        if to_remove:
            c.uid('STORE', str(uid), '-FLAGS', '(%s)' % ' '.join(to_remove))
