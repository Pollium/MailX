
from marshmallow import fields
from marshmallow.utils import ensure_text_type
from marshmallow.exceptions import ValidationError

from cryptography.hazmat.primitives import serialization

from mailu.core.crypto_keys import gen_key
from mailu.config_io.render import HIDDEN, _Multiline

class LazyStringField(fields.String):

    def _serialize(self, value, attr, obj, **kwargs):
        return value if value else ''

class CommaSeparatedListField(fields.Raw):

    default_error_messages = {
        "invalid": "Not a valid string or list.",
        "invalid_utf8": "Not a valid utf-8 string or list.",
    }

    def _deserialize(self, value, attr, data, **kwargs):
        if not value:
            return []

        if isinstance(value, list):
            try:
                value = [ensure_text_type(item) for item in value]
            except UnicodeDecodeError as exc:
                raise self.make_error("invalid_utf8") from exc
        else:
            if not isinstance(value, (str, bytes)):
                raise self.make_error("invalid")
            try:
                value = ensure_text_type(value)
            except UnicodeDecodeError as exc:
                raise self.make_error("invalid_utf8") from exc
            else:
                value = filter(bool, (item.strip() for item in value.split(',')))

        return list(value)

class DkimKeyField(fields.String):

    default_error_messages = {
        "invalid": "Not a valid string or list.",
        "invalid_utf8": "Not a valid utf-8 string or list.",
    }

    def _serialize(self, value, attr, obj, **kwargs):
        if not value:
            return ''
        return _Multiline(value.decode('utf-8'))

    def _wrap_key(self, begin, data, end):
        yield begin
        pos = 0
        while pos < len(data):
            yield data[pos:pos+64]
            pos += 64
        yield end
        yield ''

    def _deserialize(self, value, attr, data, **kwargs):
        if isinstance(value, list):
            try:
                value = ''.join(ensure_text_type(item) for item in value).strip()
            except UnicodeDecodeError as exc:
                raise self.make_error("invalid_utf8") from exc
        else:
            if not isinstance(value, (str, bytes)):
                raise self.make_error("invalid")
            try:
                value = ensure_text_type(value).strip()
            except UnicodeDecodeError as exc:
                raise self.make_error("invalid_utf8") from exc

        if value.lower() == '-generate-':
            return gen_key()

        if not value or str(value) == '<hidden>':
            return None

        bad_key = value

        try:
            if value.startswith('-----BEGIN '):
                end = value.index('-----', 11) + 5
                header = value[:end]
                value = value[end:]
            else:
                header = '-----BEGIN PRIVATE KEY-----'

            if (pos := value.find('-----END ')) >= 0:
                end = value.index('-----', pos+9) + 5
                footer = value[pos:end]
                value = value[:pos]
            else:
                footer = '-----END PRIVATE KEY-----'
        except ValueError as exc:
            raise ValidationError(f'invalid dkim key {bad_key!r}') from exc

        value = ''.join(value.split())
        bad_key = f'{value[:25]}...{value[-10:]}' if len(value) > 40 else value
        value = ('\n'.join(self._wrap_key(header, value, footer))).encode('ascii')

        try:
            serialization.load_pem_private_key(value, password=None)
        except (UnicodeEncodeError, ValueError) as exc:
            raise ValidationError(f'invalid dkim key {bad_key!r}') from exc

        return value

class PasswordField(fields.Str):

    _hashes = {'PBKDF2', 'BLF-CRYPT', 'SHA512-CRYPT', 'SHA256-CRYPT', 'MD5-CRYPT', 'CRYPT'}

    def _serialize(self, value, attr, obj, **kwargs):
        if value.startswith('{') and (end := value.find('}', 1)) >= 0:
            if value[1:end] in self._hashes:
                return value[end+1:]
        return value

    def _deserialize(self, value, attr, data, **kwargs):
        if data.get('hash_password'):
            inst = self.metadata['model']()
            inst.set_password(value)
            value = inst.password
            del inst

        if value.startswith('{') and (end := value.find('}', 1)) >= 0:
            if value[1:end] in self._hashes:
                value = value[end+1:]

        inst = self.metadata['model'](password=value)
        try:
            inst.check_password('')
        except ValueError as exc:
            raise ValidationError(f'invalid password hash {value!r}') from exc
        del inst

        return value
