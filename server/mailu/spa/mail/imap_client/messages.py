
import email
import re
from email.utils import parsedate_to_datetime

from ._base import (
    _addresses, _decode, _imap, _keywords_from_flags, _parse_flags, _quote,
)

def list_messages(folder, page, page_size, search=None):
    with _imap() as c:
        typ, data = c.select(_quote(folder), readonly=True)
        if typ != 'OK':
            return {'folder': folder, 'total': 0, 'page': page, 'pageSize': page_size, 'messages': []}
        total_all = int(data[0]) if data and data[0] else 0
        if not total_all:
            return {'folder': folder, 'total': 0, 'page': page, 'pageSize': page_size, 'messages': []}

        uids = None
        if search and search.strip():
            q = search.strip()
            typ, res = c.uid('SEARCH', None,
                             '(OR OR SUBJECT %s FROM %s BODY %s)' % (
                                 _quote(q), _quote(q), _quote(q)))
            ids = res[0].split() if typ == 'OK' and res and res[0] else []
            uids = sorted((int(x) for x in ids), reverse=True)

        total = len(uids) if uids is not None else total_all
        messages = []

        if uids is not None:
            slice_ = uids[page * page_size: page * page_size + page_size]
            if slice_:
                seq = ','.join(str(u) for u in slice_)
                messages = _fetch_summaries(c, seq, by_uid=True)
                messages.sort(key=lambda m: m['uid'], reverse=True)
        else:
            end = total_all - page * page_size
            start = max(1, end - page_size + 1)
            if end < 1:
                return {'folder': folder, 'total': total, 'page': page, 'pageSize': page_size, 'messages': []}
            seq = '%d:%d' % (start, end)
            messages = _fetch_summaries(c, seq, by_uid=False)
            messages.reverse()
        return {'folder': folder, 'total': total, 'page': page, 'pageSize': page_size, 'messages': messages}

def _fetch_summaries(c, seq, by_uid):
    items = []
    if by_uid:
        typ, data = c.uid('FETCH', seq,
                          '(UID FLAGS BODYSTRUCTURE BODY.PEEK[HEADER.FIELDS (SUBJECT FROM TO DATE)])')
    else:
        typ, data = c.fetch(seq,
                            '(UID FLAGS BODYSTRUCTURE BODY.PEEK[HEADER.FIELDS (SUBJECT FROM TO DATE)])')
    if typ != 'OK' or not data:
        return items
    for part in data:
        if not isinstance(part, tuple) or len(part) < 2:
            continue
        meta = part[0]
        header_bytes = part[1] or b''
        uid_m = re.search(rb'UID (\d+)', meta)
        uid = int(uid_m.group(1)) if uid_m else 0
        flags = _parse_flags(meta)
        has_att = b'attachment' in (meta.lower())
        msg = email.message_from_bytes(header_bytes)
        date_iso = None
        if msg['Date']:
            try:
                date_iso = parsedate_to_datetime(msg['Date']).isoformat()
            except Exception:
                date_iso = None
        items.append({
            'uid': uid,
            'subject': _decode(msg['Subject']) or '(sin asunto)',
            'from': _addresses(msg['From']),
            'to': _addresses(msg['To']),
            'date': date_iso,
            'seen': '\\Seen' in flags,
            'flagged': '\\Flagged' in flags,
            'answered': '\\Answered' in flags,
            'hasAttachments': has_att,
            'keywords': _keywords_from_flags(flags),
            'preview': None,
        })
    return items

def get_message(folder, uid):
    with _imap() as c:
        c.select(_quote(folder))
        typ, data = c.uid('FETCH', str(uid), '(FLAGS RFC822)')
        if typ != 'OK' or not data or not isinstance(data[0], tuple):
            return None
        flags = _parse_flags(data[0][0])
        msg = email.message_from_bytes(data[0][1])
        try:
            c.uid('STORE', str(uid), '+FLAGS', '(\\Seen)')
        except Exception:
            pass
        html, text, attachments = _extract_body(msg)
        return {
            'uid': uid,
            'messageId': msg['Message-ID'],
            'subject': _decode(msg['Subject']) or '(sin asunto)',
            'from': _addresses(msg['From']),
            'to': _addresses(msg['To']),
            'cc': _addresses(msg['Cc']),
            'replyTo': _addresses(msg['Reply-To']),
            'date': parsedate_to_datetime(msg['Date']).isoformat() if msg['Date'] else None,
            'seen': True,
            'flagged': '\\Flagged' in flags,
            'keywords': _keywords_from_flags(flags),
            'html': html,
            'text': text,
            'attachments': attachments,
        }

def _extract_body(msg):
    html = text = None
    attachments = []
    idx = 0
    for part in msg.walk():
        if part.is_multipart():
            continue
        ctype = part.get_content_type()
        disp = (part.get_content_disposition() or '')
        filename = part.get_filename()
        if disp == 'attachment' or (filename and ctype not in ('text/plain', 'text/html')):
            payload = part.get_payload(decode=True) or b''
            attachments.append({
                'partId': part.get('Content-ID') or str(idx),
                'filename': _decode(filename) or f'adjunto-{idx + 1}',
                'contentType': ctype,
                'size': len(payload),
            })
            idx += 1
        elif ctype == 'text/html' and html is None:
            html = _payload_text(part)
        elif ctype == 'text/plain' and text is None:
            text = _payload_text(part)
    return html, text, attachments

def _payload_text(part):
    payload = part.get_payload(decode=True)
    if payload is None:
        return None
    charset = part.get_content_charset() or 'utf-8'
    try:
        return payload.decode(charset, errors='replace')
    except (LookupError, TypeError):
        return payload.decode('utf-8', errors='replace')

def get_attachment(folder, uid, filename):
    with _imap() as c:
        c.select(_quote(folder))
        typ, data = c.uid('FETCH', str(uid), '(RFC822)')
        if typ != 'OK' or not data or not isinstance(data[0], tuple):
            return None
        msg = email.message_from_bytes(data[0][1])
        for part in msg.walk():
            if part.is_multipart():
                continue
            if (_decode(part.get_filename()) or '') == filename:
                return {
                    'filename': filename,
                    'contentType': part.get_content_type() or 'application/octet-stream',
                    'content': part.get_payload(decode=True) or b'',
                }
    return None
