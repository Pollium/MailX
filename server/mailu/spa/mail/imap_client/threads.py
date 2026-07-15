
import imaplib

from ._base import _imap, _quote
from .messages import _fetch_summaries, list_messages

def _supports_thread(c):
    try:
        typ, data = c.capability()
        if typ != 'OK' or not data:
            return False
        caps = b' '.join(
            x if isinstance(x, bytes) else str(x).encode() for x in data
        ).upper()
        return b'THREAD=REFERENCES' in caps
    except Exception:
        return False

def _parse_thread(raw):
    if isinstance(raw, bytes):
        text = raw.decode(errors='replace')
    else:
        text = str(raw or '')
    threads = []
    current = None
    depth = 0
    num = ''

    def flush():
        nonlocal num
        if num and current is not None:
            try:
                current.append(int(num))
            except ValueError:
                pass
        num = ''

    for ch in text:
        if ch == '(':
            flush()
            if depth == 0:
                current = []
            depth += 1
        elif ch == ')':
            flush()
            depth -= 1
            if depth <= 0:
                depth = 0
                if current:
                    threads.append(current)
                current = None
        elif ch.isdigit():
            num += ch
        else:
            flush()
    flush()
    return threads

def _build_thread(msgs):
    ordered = sorted(msgs, key=lambda m: (m.get('date') or '', m.get('uid') or 0))
    first = ordered[0]
    latest = ordered[-1]
    unread = sum(1 for m in ordered if not m.get('seen'))
    seen_addr = set()
    participants = []
    for m in ordered:
        for a in (m.get('from') or []):
            addr = a.get('address')
            if addr and addr not in seen_addr:
                seen_addr.add(addr)
                participants.append(a)
    subject = first.get('subject') or latest.get('subject') or '(sin asunto)'
    return {
        'uids': [m['uid'] for m in ordered],
        'messageCount': len(ordered),
        'unreadCount': unread,
        'root': latest,
        'latestDate': latest.get('date'),
        'subject': subject,
        'participants': participants,
        'messages': ordered,
    }

def _threads_from_flat(folder, page, page_size, search):
    flat = list_messages(folder, page, page_size, search)
    threads = [_build_thread([m]) for m in flat['messages']]
    return {
        'folder': folder, 'total': flat['total'], 'page': flat['page'],
        'pageSize': flat['pageSize'], 'threads': threads,
    }

def list_threads(folder, page, page_size, search=None):
    if search and search.strip():
        return _threads_from_flat(folder, page, page_size, search)
    try:
        with _imap() as c:
            typ, data = c.select(_quote(folder), readonly=True)
            if typ != 'OK':
                return {'folder': folder, 'total': 0, 'page': page,
                        'pageSize': page_size, 'threads': []}
            if not (data and data[0] and int(data[0])):
                return {'folder': folder, 'total': 0, 'page': page,
                        'pageSize': page_size, 'threads': []}
            if not _supports_thread(c):
                return _threads_from_flat(folder, page, page_size, search)

            t_typ, t_data = 'NO', None
            for charset in ('UTF-8', 'US-ASCII'):
                try:
                    t_typ, t_data = c.uid('THREAD', 'REFERENCES', charset, 'ALL')
                except imaplib.IMAP4.error:
                    t_typ, t_data = 'NO', None
                if t_typ == 'OK':
                    break
            if t_typ != 'OK' or not t_data:
                return _threads_from_flat(folder, page, page_size, search)

            raw = b' '.join(
                x if isinstance(x, bytes) else str(x or '').encode()
                for x in t_data if x is not None
            )
            threads = _parse_thread(raw)
            if not threads:
                return _threads_from_flat(folder, page, page_size, search)

            threads.sort(key=lambda t: max(t), reverse=True)
            total = len(threads)
            page_threads = threads[page * page_size: page * page_size + page_size]

            all_uids = [u for t in page_threads for u in t]
            summaries = {}
            if all_uids:
                seq = ','.join(str(u) for u in all_uids)
                for s in _fetch_summaries(c, seq, by_uid=True):
                    summaries[s['uid']] = s

            out = []
            for t in page_threads:
                msgs = [summaries[u] for u in t if u in summaries]
                if msgs:
                    out.append(_build_thread(msgs))
            return {'folder': folder, 'total': total, 'page': page,
                    'pageSize': page_size, 'threads': out}
    except Exception:
        try:
            return _threads_from_flat(folder, page, page_size, search)
        except Exception:
            return {'folder': folder, 'total': 0, 'page': page,
                    'pageSize': page_size, 'threads': []}
