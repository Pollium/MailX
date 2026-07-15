
import click
from flask.cli import with_appcontext

from mailu import models

db = models.db

def _get_or_create_domain(domain_name):
    domain = models.Domain.query.get(domain_name)
    if domain is None:
        domain = models.Domain(name=domain_name)
        db.session.add(domain)
    return domain

@click.command()
@click.argument('localpart')
@click.argument('domain_name')
@click.argument('password')
@click.option('-m', '--mode', default='create', metavar='MODE', help='''\b'create' (default): create user. it's an error if user already exists
'ifmissing': only update password if user is missing
'update': create user or update password if user exists
''')
@with_appcontext
def admin(localpart, domain_name, password, mode):
    if mode not in ('create', 'update', 'ifmissing'):
        raise click.ClickException(f'invalid mode: {mode!r}')

    domain = _get_or_create_domain(domain_name)

    email = f'{localpart}@{domain_name}'
    if user := models.User.query.get(email):
        if mode == 'ifmissing':
            print(f'user {email!r} exists, not updating')
            return
        elif mode == 'update':
            user.set_password(password)
            db.session.commit()
            print("updated admin password")
        else:
            raise click.ClickException(f'user {email!r} exists, not created')
    else:
        user = models.User(localpart=localpart, domain=domain, global_admin=True)
        db.session.add(user)
        user.set_password(password)
        db.session.commit()
        print("created admin user")

@click.command()
@click.argument('localpart')
@click.argument('domain_name')
@click.argument('password')
@with_appcontext
def user(localpart, domain_name, password):
    u = models.User(
        localpart=localpart,
        domain=_get_or_create_domain(domain_name),
        global_admin=False,
        change_pw_next_login=True,
    )
    u.set_password(password)
    db.session.add(u)
    db.session.commit()

@click.command()
@click.argument('localpart')
@click.argument('domain_name')
@click.argument('password')
@with_appcontext
def password(localpart, domain_name, password):
    email = f'{localpart}@{domain_name}'
    u = models.User.query.get(email)
    if u:
        u.set_password(password)
        u.change_pw_next_login = True
    else:
        print(f'User {email} not found.')
    db.session.commit()

@click.command()
@click.argument('localpart')
@click.argument('domain_name')
@click.argument('password_hash')
@with_appcontext
def user_import(localpart, domain_name, password_hash):
    u = models.User(localpart=localpart,
                    domain=_get_or_create_domain(domain_name),
                    global_admin=False)
    u.set_password(password_hash, raw=True)
    db.session.add(u)
    db.session.commit()

@click.command()
@click.argument('email')
@click.option('-r', '--really', is_flag=True)
@with_appcontext
def user_delete(email, really=False):
    if u := models.User.query.get(email):
        if really:
            db.session.delete(u)
        else:
            u.enabled = False
        db.session.commit()
