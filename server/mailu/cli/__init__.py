
import os
import socket
import uuid

import click
from flask import current_app as app
from flask.cli import FlaskGroup, with_appcontext

from mailu.cli.users import admin, user, password, user_import, user_delete
from mailu.cli.domains import domain, setlimits, setmanager, alias, alias_delete
from mailu.cli.config import config_import, config_export, config_update

@click.group(cls=FlaskGroup, context_settings={'help_option_names': ['-?', '-h', '--help']})
def mailu():
    pass

@mailu.command()
@with_appcontext
def advertise():
    if os.path.isfile(app.config['INSTANCE_ID_PATH']):
        with open(app.config['INSTANCE_ID_PATH'], 'r') as handle:
            instance_id = handle.read()
    else:
        instance_id = str(uuid.uuid4())
        with open(app.config['INSTANCE_ID_PATH'], 'w') as handle:
            handle.write(instance_id)
    if not app.config['DISABLE_STATISTICS']:
        try:
            socket.gethostbyname(app.config['STATS_ENDPOINT'].format(instance_id))
        except OSError:
            pass

mailu.add_command(admin)
mailu.add_command(user)
mailu.add_command(password)
mailu.add_command(user_import)
mailu.add_command(user_delete)
mailu.add_command(domain)
mailu.add_command(setlimits)
mailu.add_command(setmanager)
mailu.add_command(alias)
mailu.add_command(alias_delete)
mailu.add_command(config_import)
mailu.add_command(config_export)
mailu.add_command(config_update)
