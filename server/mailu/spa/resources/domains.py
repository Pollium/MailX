
import flask

from mailu import models
from mailu.spa.api import (api, get_or_404, apply_writable, check_unique,
                           commit_no_content, commit_created)
from mailu.spa.access import (authenticated, global_admin, csrf_protect,
                              assert_can_access_domain, filter_by_managed)
from mailu.spa.serializers import to_domain, json_body, require
from mailu.spa.services import dns_check

_WRITABLE = {
    'comment': 'comment',
    'maxUsers': 'max_users',
    'maxAliases': 'max_aliases',
    'maxQuotaBytes': 'max_quota_bytes',
    'signupEnabled': 'signup_enabled',
}

@api.route('/domains', methods=['GET'])
@authenticated
def domains_list():
    items = filter_by_managed(models.Domain.query.all(), lambda d: d.name)
    return flask.jsonify([to_domain(d) for d in items])

@api.route('/domains/dns-summary', methods=['GET'])
@authenticated
def domains_dns_summary():
    items = filter_by_managed(models.Domain.query.all(), lambda d: d.name)
    hostname = flask.current_app.config['HOSTNAME']
    selector = flask.current_app.config['DKIM_SELECTOR']
    summary = [
        {'name': d.name, 'status': dns_check.summarize_dns(d, hostname, selector)}
        for d in items
    ]
    return flask.jsonify(summary)

@api.route('/domains/<name>', methods=['GET'])
@authenticated
def domains_get(name):
    assert_can_access_domain(name)
    return flask.jsonify(to_domain(get_or_404(models.Domain, name, 'Dominio')))

@api.route('/domains', methods=['POST'])
@global_admin
@csrf_protect
def domains_create():
    data = json_body()
    require(data, 'name')
    check_unique(models.Domain, data['name'], 'El dominio')
    models.db.session.add(models.Domain(
        name=data['name'],
        comment=data.get('comment'),
        max_users=data.get('maxUsers', -1),
        max_aliases=data.get('maxAliases', -1),
        max_quota_bytes=data.get('maxQuotaBytes', 0),
        signup_enabled=data.get('signupEnabled', False),
    ))
    return commit_created()

@api.route('/domains/<name>', methods=['PATCH'])
@authenticated
@csrf_protect
def domains_update(name):
    assert_can_access_domain(name)
    apply_writable(get_or_404(models.Domain, name, 'Dominio'),
                   json_body(), _WRITABLE)
    return commit_no_content()

@api.route('/domains/<name>', methods=['DELETE'])
@global_admin
@csrf_protect
def domains_delete(name):
    models.db.session.delete(get_or_404(models.Domain, name, 'Dominio'))
    return commit_no_content()

@api.route('/domains/<name>/dkim', methods=['POST'])
@authenticated
@csrf_protect
def domains_dkim(name):
    assert_can_access_domain(name)
    get_or_404(models.Domain, name, 'Dominio').generate_dkim_key()
    return commit_no_content()

@api.route('/domains/<name>/zonefile', methods=['GET'])
@authenticated
def domains_zonefile(name):
    assert_can_access_domain(name)
    d = get_or_404(models.Domain, name, 'Dominio')
    lines = [v for v in (d.dns_mx, d.dns_spf, d.dns_dkim, d.dns_dmarc,
                         d.dns_dmarc_report) if v]
    lines.extend(d.dns_tlsa or [])
    lines.extend(d.dns_autoconfig or [])
    body = '\n'.join(lines) + '\n'
    resp = flask.make_response(body)
    resp.headers['Content-Type'] = 'text/plain; charset=utf-8'
    resp.headers['Content-Disposition'] = f'attachment; filename="{name}-zonefile.txt"'
    return resp

@api.route('/domains/<name>/dns-check', methods=['GET'])
@authenticated
def domains_dns_check(name):
    assert_can_access_domain(name)
    d = get_or_404(models.Domain, name, 'Dominio')
    checks = dns_check.run_dns_check(
        d,
        flask.current_app.config['HOSTNAME'],
        flask.current_app.config['DKIM_SELECTOR'],
    )
    return flask.jsonify({'checks': checks})
