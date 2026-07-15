
import base64
from email.message import EmailMessage
from email.policy import SMTP as SMTP_POLICY

def build_message(from_addr, data):
    to = data.get('to') or []
    cc = data.get('cc') or []
    bcc = data.get('bcc') or []
    msg = EmailMessage()
    msg['From'] = from_addr
    if to:
        msg['To'] = ', '.join(to)
    if cc:
        msg['Cc'] = ', '.join(cc)
    msg['Subject'] = data.get('subject') or ''
    if data.get('inReplyTo'):
        msg['In-Reply-To'] = data['inReplyTo']
        msg['References'] = data['inReplyTo']
    msg.set_content(data.get('text') or '')
    if data.get('html'):
        msg.add_alternative(data['html'], subtype='html')
    for att in data.get('attachments') or []:
        content = base64.b64decode(att['contentBase64'])
        ctype = att.get('contentType') or 'application/octet-stream'
        maintype, _, subtype = ctype.partition('/')
        msg.add_attachment(content, maintype=maintype or 'application',
                           subtype=subtype or 'octet-stream',
                           filename=att.get('filename') or 'adjunto')
    envelope = list(to) + list(cc) + list(bcc)
    return msg, envelope

def test_bcc_not_in_headers_but_in_envelope():
    msg, envelope = build_message('me@example.com', {
        'to': ['a@example.com'], 'cc': ['c@example.com'], 'bcc': ['secret@example.com'],
        'subject': 'Hola', 'text': 'cuerpo',
    })
    raw = msg.as_bytes().decode('utf-8', 'replace')
    assert 'bcc:' not in raw.lower()
    assert 'secret@example.com' not in raw
    assert envelope == ['a@example.com', 'c@example.com', 'secret@example.com']
    assert 'a@example.com' in raw and 'c@example.com' in raw

def test_in_reply_to_threading():
    msg, _ = build_message('me@example.com', {
        'to': ['a@example.com'], 'subject': 'Re', 'text': 'x', 'inReplyTo': '<orig@x>',
    })
    assert msg['In-Reply-To'] == '<orig@x>'
    assert msg['References'] == '<orig@x>'

def test_crlf_line_endings():
    msg, _ = build_message('me@example.com', {
        'to': ['a@example.com'], 'subject': 'S', 'text': 'línea1\nlínea2',
    })
    raw = msg.as_bytes(policy=SMTP_POLICY)
    assert b'\r\n' in raw

if __name__ == '__main__':
    test_bcc_not_in_headers_but_in_envelope()
    test_in_reply_to_threading()
    test_crlf_line_endings()
    print('OK: build_message tests passed')
