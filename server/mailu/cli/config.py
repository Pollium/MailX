
import os
import sys

import click
import yaml
from flask.cli import with_appcontext

from mailu import models
from mailu.config_io import MailuSchema, Logger, RenderJSON

db = models.db

@click.command()
@click.option('-v', '--verbose', count=True, help='Increase verbosity.')
@click.option('-s', '--secrets', is_flag=True, help='Show secret attributes in messages.')
@click.option('-d', '--debug', is_flag=True, help='Enable debug output.')
@click.option('-q', '--quiet', is_flag=True, help='Quiet mode - only show errors.')
@click.option('-c', '--color', is_flag=True, help='Force colorized output.')
@click.option('-u', '--update', is_flag=True, help='Update mode - merge input with existing config.')
@click.option('-n', '--dry-run', is_flag=True, help='Perform a trial run with no changes made.')
@click.argument('source', metavar='[FILENAME|-]', type=click.File(mode='r'), default=sys.stdin)
@with_appcontext
def config_import(verbose=0, secrets=False, debug=False, quiet=False, color=False,
                  update=False, dry_run=False, source=None):
    log = Logger(want_color=color or None, can_color=sys.stdout.isatty(), secrets=secrets, debug=debug)
    log.lexer = 'python'
    log.strip = True
    log.verbose = 0 if quiet else verbose
    log.quiet = quiet

    context = {
        'import': True,
        'update': update,
        'clear': not update,
        'callback': log.track_serialize,
    }

    schema = MailuSchema(only=MailuSchema.Meta.order, context=context)

    try:
        with models.db.session.no_autoflush:
            config = schema.loads(source)
        if not quiet and (dry_run or verbose):
            db.session.flush()
        config.check()
    except Exception as exc:
        if msg := log.format_exception(exc):
            raise click.ClickException(msg) from exc
        raise

    if dry_run:
        log.changes('Dry run. Not committing changes.')
        db.session.rollback()
    else:
        log.changes('Committing changes.')
        db.session.commit()

@click.command()
@click.option('-f', '--full', is_flag=True, help='Include attributes with default value.')
@click.option('-s', '--secrets', is_flag=True, help='Include secret attributes (dkim-key, passwords).')
@click.option('-d', '--dns', is_flag=True, help='Include dns records.')
@click.option('-c', '--color', is_flag=True, help='Force colorized output.')
@click.option('-o', '--output-file', 'output', default=sys.stdout, type=click.File(mode='w'),
              help='Save configuration to file.')
@click.option('-j', '--json', 'as_json', is_flag=True, help='Export configuration in json format.')
@click.argument('only', metavar='[FILTER]...', nargs=-1)
@with_appcontext
def config_export(full=False, secrets=False, color=False, dns=False, output=None, as_json=False, only=None):
    log = Logger(want_color=color or None, can_color=output.isatty())
    only = only or MailuSchema.Meta.order

    context = {'full': full, 'secrets': secrets, 'dns': dns}

    old_umask = os.umask(0o077)
    try:
        schema = MailuSchema(only=only, context=context)
        if as_json:
            schema.opts.render_module = RenderJSON
            log.lexer = 'json'
            log.strip = True
        print(log.colorize(schema.dumps(models.MailuConfig())), file=output)
    except Exception as exc:
        if msg := log.format_exception(exc):
            raise click.ClickException(msg) from exc
        raise
    finally:
        os.umask(old_umask)

@click.command()
@click.option('-v', '--verbose')
@click.option('-d', '--delete-objects')
@with_appcontext
def config_update(verbose=False, delete_objects=False):
    new_config = yaml.safe_load(sys.stdin)
    domains = new_config.get('domains', [])
    tracked_domains = set()

    for domain_config in domains:
        if verbose:
            print(str(domain_config))
        domain_name = domain_config['name']
        max_users = domain_config.get('max_users', -1)
        max_aliases = domain_config.get('max_aliases', -1)
        max_quota_bytes = domain_config.get('max_quota_bytes', 0)
        tracked_domains.add(domain_name)
        d = models.Domain.query.get(domain_name)
        if not d:
            d = models.Domain(name=domain_name, max_users=max_users,
                              max_aliases=max_aliases, max_quota_bytes=max_quota_bytes)
            db.session.add(d)
            print(f'Added {domain_config}')
        else:
            d.max_users = max_users
            d.max_aliases = max_aliases
            d.max_quota_bytes = max_quota_bytes
            db.session.add(d)
            print(f'Updated {domain_config}')

    users = new_config.get('users', [])
    tracked_users = set()
    user_optional_params = (
        'comment', 'quota_bytes', 'global_admin', 'enable_imap', 'enable_pop',
        'forward_enabled', 'forward_destination', 'reply_enabled', 'reply_subject',
        'reply_body', 'displayed_name', 'spam_enabled', 'spam_mark_as_read',
        'email', 'spam_threshold',
    )

    for user_config in users:
        if verbose:
            print(str(user_config))
        localpart = user_config['localpart']
        domain_name = user_config['domain']
        password_hash = user_config.get('password_hash', None)
        d = models.Domain.query.get(domain_name)
        email = f'{localpart}@{domain_name}'
        optional_params = {k: user_config[k] for k in user_optional_params if k in user_config}
        if not d:
            d = models.Domain(name=domain_name)
            db.session.add(d)
        u = models.User.query.get(email)
        tracked_users.add(email)
        tracked_domains.add(domain_name)
        if not u:
            u = models.User(localpart=localpart, domain=d, **optional_params)
        else:
            for k, v in optional_params.items():
                setattr(u, k, v)
        u.set_password(password_hash, raw=True)
        db.session.add(u)

    aliases = new_config.get('aliases', [])
    tracked_aliases = set()

    for alias_config in aliases:
        if verbose:
            print(str(alias_config))
        localpart = alias_config['localpart']
        domain_name = alias_config['domain']
        destination = (alias_config['destination'].split(',')
                       if isinstance(alias_config['destination'], str)
                       else alias_config['destination'])
        wildcard = alias_config.get('wildcard', False)
        d = models.Domain.query.get(domain_name)
        email = f'{localpart}@{domain_name}'
        if not d:
            d = models.Domain(name=domain_name)
            db.session.add(d)
        a = models.Alias.query.get(email)
        tracked_aliases.add(email)
        tracked_domains.add(domain_name)
        if not a:
            a = models.Alias(localpart=localpart, domain=d, wildcard=wildcard,
                             destination=destination, email=email)
        else:
            a.destination = destination
            a.wildcard = wildcard
        db.session.add(a)

    db.session.commit()

    for manager_config in new_config.get('managers', []):
        if verbose:
            print(str(manager_config))
        domain_name = manager_config['domain']
        user_name = manager_config['user']
        d = models.Domain.query.get(domain_name)
        manageruser = models.User.query.get(f'{user_name}@{domain_name}')
        if manageruser not in d.managers:
            d.managers.append(manageruser)
        db.session.add(d)

    db.session.commit()

    if delete_objects:
        for u in db.session.query(models.User).all():
            if u.email not in tracked_users:
                if verbose:
                    print(f'Deleting user: {u.email}')
                db.session.delete(u)
        for a in db.session.query(models.Alias).all():
            if a.email not in tracked_aliases:
                if verbose:
                    print(f'Deleting alias: {a.email}')
                db.session.delete(a)
        for d in db.session.query(models.Domain).all():
            if d.name not in tracked_domains:
                if verbose:
                    print(f'Deleting domain: {d.name}')
                db.session.delete(d)

    db.session.commit()
