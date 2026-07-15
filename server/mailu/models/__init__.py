
from mailu.models import base as _base
from mailu.models.base import (
    db,
    Base,
    Email,
    IdnaDomain,
    IdnaEmail,
    CommaSeparatedList,
    JSONEncoded,
)
from mailu.models.domain import Domain, Alternative, Relay
from mailu.models.user import User, Token, Fetch
from mailu.models.alias import Alias
from mailu.models.config import Config

managers = _base._build_managers_table()

from mailu.models.mailu_config import MailuConfig
