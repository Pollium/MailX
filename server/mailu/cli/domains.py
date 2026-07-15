
import click
from flask.cli import with_appcontext

from mailu import models

db = models.db

@click.command()
@click.argument('domain_name')
@click.option('-u', '--max-users')
@click.option('-a', '--max-aliases')
@click.option('-q', '--max-quota-bytes')
@with_appcontext
def domain(domain_name, max_users=-1, max_aliases=-1, max_quota_bytes=0):
    if not models.Domain.query.get(domain_name):
        db.session.add(models.Domain(
            name=domain_name,
            max_users=max_users,
            max_aliases=max_aliases,
            max_quota_bytes=max_quota_bytes,
        ))
        db.session.commit()

@click.command()
@click.argument('domain_name')
@click.argument('max_users')
@click.argument('max_aliases')
@click.argument('max_quota_bytes')
@with_appcontext
def setlimits(domain_name, max_users, max_aliases, max_quota_bytes):
    d = models.Domain.query.get(domain_name)
    d.max_users = max_users
    d.max_aliases = max_aliases
    d.max_quota_bytes = max_quota_bytes
    db.session.add(d)
    db.session.commit()

@click.command()
@click.argument('domain_name')
@click.argument('user_name')
@with_appcontext
def setmanager(domain_name, user_name='manager'):
    d = models.Domain.query.get(domain_name)
    manageruser = models.User.query.get(f'{user_name}@{domain_name}')
    d.managers.append(manageruser)
    db.session.add(d)
    db.session.commit()

@click.command()
@click.argument('localpart')
@click.argument('domain_name')
@click.argument('destination')
@click.option('-w', '--wildcard', is_flag=True)
@with_appcontext
def alias(localpart, domain_name, destination, wildcard=False):
    d = models.Domain.query.get(domain_name)
    if not d:
        d = models.Domain(name=domain_name)
        db.session.add(d)
    db.session.add(models.Alias(
        localpart=localpart,
        domain=d,
        wildcard=wildcard,
        destination=destination.split(','),
        email=f'{localpart}@{domain_name}',
    ))
    db.session.commit()

@click.command()
@click.argument('email')
@with_appcontext
def alias_delete(email):
    if a := models.Alias.query.get(email):
        db.session.delete(a)
        db.session.commit()
