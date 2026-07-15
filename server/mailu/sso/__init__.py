from flask import Blueprint

sso = Blueprint('sso', __name__, static_folder=None)

from mailu.sso.views import *
