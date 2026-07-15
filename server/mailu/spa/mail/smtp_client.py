
import smtplib
import ssl
from email.message import EmailMessage
from email.policy import SMTP as SMTP_POLICY

from mailu.spa.mail import creds

def build_message(from_addr, data):
    import base64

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
    in_reply_to = data.get('inReplyTo')
    if in_reply_to:
        msg['In-Reply-To'] = in_reply_to
        msg['References'] = in_reply_to

    text = data.get('text') or ''
    html = data.get('html')
    msg.set_content(text)
    if html:
        msg.add_alternative(html, subtype='html')

    for att in data.get('attachments') or []:
        content = base64.b64decode(att['contentBase64'])
        ctype = att.get('contentType') or 'application/octet-stream'
        maintype, _, subtype = ctype.partition('/')
        msg.add_attachment(content, maintype=maintype or 'application',
                           subtype=subtype or 'octet-stream',
                           filename=att.get('filename') or 'adjunto')

    envelope = list(to) + list(cc) + list(bcc)
    return msg, envelope

def send(from_addr, data):
    msg, envelope = build_message(from_addr, data)
    raw = msg.as_bytes(policy=SMTP_POLICY)

    s = creds.mail_settings()
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    with smtplib.SMTP(s['host'], s['smtp_port']) as client:
        client.starttls(context=ctx)
        client.login(creds.mail_user(), creds.mail_password())
        client.sendmail(from_addr, envelope, raw)
    return raw
