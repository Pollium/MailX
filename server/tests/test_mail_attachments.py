import email
from email.message import EmailMessage

from mailu.spa.mail.imap_client.messages import _attachment_parts, _extract_body

def _message():
    msg = EmailMessage()
    msg['Subject'] = 'Adjuntos'
    msg.set_content('cuerpo')
    msg.add_alternative('<p>cuerpo</p>', subtype='html')
    msg.add_attachment(b'uno', maintype='application', subtype='pdf', filename='doc.pdf')
    msg.add_attachment(b'dos', maintype='application', subtype='pdf', filename='doc.pdf')
    # Parte adjunta sin nombre: se lista como adjunto-3.
    msg.add_attachment(b'tres', maintype='application', subtype='octet-stream')
    return email.message_from_bytes(msg.as_bytes())

def test_extract_body_lists_attachments_by_index():
    html, text, attachments = _extract_body(_message())
    assert text.strip() == 'cuerpo'
    assert html.strip() == '<p>cuerpo</p>'
    assert [(a['partId'], a['filename']) for a in attachments] == [
        ('0', 'doc.pdf'), ('1', 'doc.pdf'), ('2', 'adjunto-3')]

def test_attachment_parts_index_matches_listing():
    # La descarga recorre las mismas partes: el partId 1 es el segundo doc.pdf.
    parts = {str(idx): part.get_payload(decode=True) for idx, part, _ in _attachment_parts(_message())}
    assert parts == {'0': b'uno', '1': b'dos', '2': b'tres'}
