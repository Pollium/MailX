
# Shim de compatibilidad: la lógica vive en mailu.spa.shared.access.
from mailu.spa.shared.access import (  # noqa: F401
    authenticated, global_admin, can_access_domain, assert_can_access_domain,
    assert_can_act_on_email, filter_by_managed, csrf_protect,
)
