
from datetime import timezone
import json
import yaml
from marshmallow import fields as ma_fields

class _Hidden:
    def __bool__(self):
        return False
    def __copy__(self):
        return self
    def __deepcopy__(self, _):
        return self
    def __eq__(self, other):
        return str(other) == '<hidden>'
    def __repr__(self):
        return '<hidden>'
    __str__ = __repr__

yaml.add_representer(
    _Hidden,
    lambda dumper, data: dumper.represent_data(str(data))
)

HIDDEN = _Hidden()

class _Multiline(str):
    pass

yaml.add_representer(
    _Multiline,
    lambda dumper, data: dumper.represent_scalar('tag:yaml.org,2002:str', data, style='|')
)

def _rfc3339(datetime):
    if datetime.tzinfo is None:
        datetime = datetime.astimezone(timezone.utc)
    res = datetime.isoformat()
    if res.endswith('+00:00'):
        return f'{res[:-6]}Z'
    return res

ma_fields.DateTime.SERIALIZATION_FUNCS['rfc3339'] = _rfc3339
ma_fields.DateTime.DESERIALIZATION_FUNCS['rfc3339'] = ma_fields.DateTime.DESERIALIZATION_FUNCS['iso']
ma_fields.DateTime.DEFAULT_FORMAT = 'rfc3339'

class JSONEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, _Hidden):
            return str(o)
        return json.JSONEncoder.default(self, o)

class RenderYAML:

    class SpacedDumper(yaml.Dumper):

        def write_line_break(self, data=None):
            super().write_line_break(data)
            if len(self.indents) == 1:
                super().write_line_break()

        def increase_indent(self, flow=False, indentless=False):
            return super().increase_indent(flow, False)

    @classmethod
    def loads(cls, *args, **kwargs):
        return yaml.safe_load(*args, **kwargs)

    _dump_defaults = {
        'Dumper': SpacedDumper,
        'default_flow_style': False,
        'allow_unicode': True,
        'sort_keys': False,
    }

    @classmethod
    def dumps(cls, *args, **kwargs):
        return yaml.dump(*args, **{**cls._dump_defaults, **kwargs})

class RenderJSON:

    @classmethod
    def loads(cls, *args, **kwargs):
        return json.loads(*args, **kwargs)

    _dump_defaults = {
        'separators': (',', ':'),
        'cls': JSONEncoder,
    }

    @classmethod
    def dumps(cls, *args, **kwargs):
        return json.dumps(*args, **{**cls._dump_defaults, **kwargs})
