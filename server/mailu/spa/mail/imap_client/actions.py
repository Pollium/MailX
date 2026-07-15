
import imaplib

from ._base import _imap, _quote
from .folders import list_folders

def move_message(from_folder, uid, to_folder):
    with _imap() as c:
        c.select(_quote(from_folder))
        try:
            c.uid('MOVE', str(uid), _quote(to_folder))
        except imaplib.IMAP4.error:
            c.uid('COPY', str(uid), _quote(to_folder))
            c.uid('STORE', str(uid), '+FLAGS', '(\\Deleted)')
            c.expunge()

def delete_message(folder, uid):
    trash = None
    for f in list_folders():
        if f['specialUse'] == 'trash':
            trash = f['path']
            break
    if trash and trash != folder:
        move_message(folder, uid, trash)
        return
    with _imap() as c:
        c.select(_quote(folder))
        c.uid('STORE', str(uid), '+FLAGS', '(\\Deleted)')
        c.expunge()

def append_to_sent(raw_bytes):
    sent = None
    for f in list_folders():
        if f['specialUse'] == 'sent':
            sent = f['path']
            break
        if f['name'].lower() in ('sent', 'sent items', 'enviados'):
            sent = f['path']
    if not sent:
        return False
    with _imap() as c:
        c.append(_quote(sent), '(\\Seen)', None, raw_bytes)
    return True
