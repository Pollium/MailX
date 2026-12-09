
import io

import flask
import flask_login

from mailu.spa.api import api, AppError
from mailu.spa.access import authenticated, csrf_protect
from mailu.spa.mail import imap_client as imap
from mailu.spa.mail import smtp_client as smtp
from mailu.spa.mail import tags_store
from mailu.spa.serializers import json_body, require

def _me():
    return flask_login.current_user.get_id()

@api.route('/mail/folders', methods=['GET'])
@authenticated
def folders_list():
    return flask.jsonify(imap.list_folders())

@api.route('/mail/folders', methods=['POST'])
@authenticated
@csrf_protect
def folders_create():
    data = json_body()
    require(data, 'name')
    imap.create_folder(data['name'], data.get('parent'))
    return flask.make_response('', 201)

@api.route('/mail/folders/rename', methods=['PATCH'])
@authenticated
@csrf_protect
def folders_rename():
    data = json_body()
    require(data, 'path', 'newPath')
    imap.rename_folder(data['path'], data['newPath'])
    return flask.make_response('', 204)

@api.route('/mail/folders', methods=['DELETE'])
@authenticated
@csrf_protect
def folders_delete():
    path = flask.request.args.get('path', '')
    if not path:
        raise AppError(400, 'Request::ValidationFailed', {'path': 'requerido'})
    imap.delete_folder(path)
    return flask.make_response('', 204)

@api.route('/mail/messages', methods=['GET'])
@authenticated
def messages_list():
    folder = flask.request.args.get('folder', 'INBOX')
    page = int(flask.request.args.get('page', 0))
    page_size = min(int(flask.request.args.get('pageSize', 50)), 100)
    search = flask.request.args.get('search')
    return flask.jsonify(imap.list_messages(folder, page, page_size, search))

@api.route('/mail/threads', methods=['GET'])
@authenticated
def threads_list():
    folder = flask.request.args.get('folder', 'INBOX')
    page = int(flask.request.args.get('page', 0))
    page_size = min(int(flask.request.args.get('pageSize', 50)), 100)
    search = flask.request.args.get('search')
    return flask.jsonify(imap.list_threads(folder, page, page_size, search))

@api.route('/mail/messages/<int:uid>', methods=['GET'])
@authenticated
def messages_get(uid):
    folder = flask.request.args.get('folder', 'INBOX')
    msg = imap.get_message(folder, uid)
    if not msg:
        raise AppError(404, 'Mail::MessageNotFound')
    return flask.jsonify(msg)

@api.route('/mail/messages/<int:uid>/flag', methods=['PATCH'])
@authenticated
@csrf_protect
def messages_flag(uid):
    data = json_body()
    require(data, 'folder', 'flag')
    if data['flag'] not in ('\\Seen', '\\Flagged'):
        raise AppError(400, 'Request::ValidationFailed', {'flag': 'no permitido'})
    imap.set_flag(data['folder'], uid, data['flag'], bool(data.get('value')))
    return flask.make_response('', 204)

@api.route('/mail/messages/<int:uid>/move', methods=['POST'])
@authenticated
@csrf_protect
def messages_move(uid):
    data = json_body()
    require(data, 'fromFolder', 'toFolder')
    imap.move_message(data['fromFolder'], uid, data['toFolder'])
    return flask.make_response('', 204)

@api.route('/mail/messages/<int:uid>', methods=['DELETE'])
@authenticated
@csrf_protect
def messages_delete(uid):
    folder = flask.request.args.get('folder', 'INBOX')
    imap.delete_message(folder, uid)
    return flask.make_response('', 204)

@api.route('/mail/messages/<int:uid>/attachment', methods=['GET'])
@authenticated
def messages_attachment(uid):
    folder = flask.request.args.get('folder', 'INBOX')
    att = imap.get_attachment(folder, uid,
                              part_id=flask.request.args.get('part'),
                              filename=flask.request.args.get('filename', ''))
    if not att:
        raise AppError(404, 'Mail::AttachmentNotFound')
    # send_file codifica el nombre (filename*=UTF-8'') y evita que comillas o saltos
    # de línea del nombre, que viene del correo, rompan la cabecera.
    resp = flask.send_file(io.BytesIO(att['content']), mimetype=att['contentType'],
                           as_attachment=True, download_name=att['filename'])
    resp.headers['X-Content-Type-Options'] = 'nosniff'
    return resp

@api.route('/mail/tags', methods=['GET'])
@authenticated
def tags_list():
    return flask.jsonify(tags_store.list_tags(_me()))

@api.route('/mail/tags', methods=['POST'])
@authenticated
@csrf_protect
def tags_add():
    data = json_body()
    require(data, 'name', 'color')
    return flask.jsonify(tags_store.add_tag(_me(), data['name'], data['color'])), 201

@api.route('/mail/tags', methods=['DELETE'])
@authenticated
@csrf_protect
def tags_remove():
    keyword = flask.request.args.get('keyword', '')
    if not keyword:
        raise AppError(400, 'Request::ValidationFailed', {'keyword': 'requerido'})
    tags_store.remove_tag(_me(), keyword)
    return flask.make_response('', 204)

@api.route('/mail/messages/<int:uid>/tags', methods=['PATCH'])
@authenticated
@csrf_protect
def messages_set_tags(uid):
    data = json_body()
    require(data, 'folder')
    imap.set_keywords(data['folder'], uid, data.get('keywords') or [])
    return flask.make_response('', 204)

@api.route('/mail/send', methods=['POST'])
@authenticated
@csrf_protect
def mail_send():
    data = json_body()
    require(data, 'to')
    raw = smtp.send(_me(), data)
    try:
        imap.append_to_sent(raw)
    except Exception:
        flask.current_app.logger.warning('No se pudo archivar en Sent', exc_info=True)
    return flask.make_response('', 201)
