
import dns.resolver
import dns.exception

import time

_SEVERITY = {'ok': 0, 'mismatch': 1, 'missing': 2, 'error': 3}

def _txt_value(record):
    if not record:
        return None
    start = record.find('"')
    end = record.rfind('"')
    if start != -1 and end > start:
        return record[start + 1:end]
    return None

def _txt_param(txt, key):
    if not txt:
        return None
    for part in txt.split(';'):
        part = part.strip()
        if part.lower().startswith(f'{key.lower()}='):
            return part[len(key) + 1:].strip()
    return None

def _resolve_txt(qname, resolver):
    try:
        answers = resolver.resolve(qname, 'TXT')
    except dns.exception.DNSException:
        return []
    out = []
    for rdata in answers:
        try:
            out.append(b''.join(rdata.strings).decode('utf-8', 'replace'))
        except Exception:
            out.append(rdata.to_text().strip('"'))
    return out

def _check_mx(domain, resolver):
    mx_found = []
    try:
        mx_found = [r.exchange.to_text().rstrip('.')
                    for r in resolver.resolve(domain.name, 'MX')]
    except dns.exception.DNSException:
        mx_found = []
    mx_status = 'ok' if domain.check_mx() else ('mismatch' if mx_found else 'missing')
    return {
        'type': 'mx',
        'label': 'MX',
        'expected': domain.dns_mx,
        'found': ', '.join(mx_found) if mx_found else None,
        'status': mx_status,
    }

def _check_spf(domain, resolver, hostname):
    txts = _resolve_txt(domain.name, resolver)
    spf = next((t for t in txts if t.lower().startswith('v=spf1')), None)
    if spf is None:
        spf_status = 'missing'
    elif 'mx' in spf.lower().split() or hostname.lower() in spf.lower():
        spf_status = 'ok'
    else:
        spf_status = 'mismatch'
    return {
        'type': 'spf',
        'label': 'SPF',
        'expected': domain.dns_spf,
        'found': spf,
        'status': spf_status,
    }

def _check_dkim(domain, resolver, selector):
    qname = f'{selector}._domainkey.{domain.name}'
    txts = _resolve_txt(qname, resolver)
    dkim = next((t for t in txts if 'v=dkim1' in t.lower()), None)
    expected_p = _txt_param(_txt_value(domain.dns_dkim), 'p')
    if dkim is None:
        dkim_status = 'missing'
    elif expected_p and _txt_param(dkim, 'p') == expected_p:
        dkim_status = 'ok'
    else:
        dkim_status = 'mismatch'
    return {
        'type': 'dkim',
        'label': 'DKIM',
        'expected': domain.dns_dkim,
        'found': dkim,
        'status': dkim_status,
    }

def _check_dmarc(domain, resolver):
    qname = f'_dmarc.{domain.name}'
    txts = _resolve_txt(qname, resolver)
    dmarc = next((t for t in txts if t.lower().startswith('v=dmarc1')), None)
    expected_p = _txt_param(_txt_value(domain.dns_dmarc), 'p')
    if dmarc is None:
        dmarc_status = 'missing'
    elif expected_p and _txt_param(dmarc, 'p') == expected_p:
        dmarc_status = 'ok'
    elif expected_p:
        dmarc_status = 'mismatch'
    else:
        dmarc_status = 'ok'
    return {
        'type': 'dmarc',
        'label': 'DMARC',
        'expected': domain.dns_dmarc,
        'found': dmarc,
        'status': dmarc_status,
    }

def run_dns_check(domain, hostname, dkim_selector):
    resolver = dns.resolver.Resolver()
    resolver.lifetime = 5
    resolver.timeout = 5

    checks = [
        _check_mx(domain, resolver),
        _check_spf(domain, resolver, hostname),
    ]
    if domain.dns_dkim is not None:
        checks.append(_check_dkim(domain, resolver, dkim_selector))
    if domain.dns_dmarc is not None:
        checks.append(_check_dmarc(domain, resolver))
    return checks

_SUMMARY_TTL = 300
_summary_cache: dict[str, tuple[float, str]] = {}

def _worst_status(checks):
    return max((c['status'] for c in checks), key=lambda s: _SEVERITY.get(s, 0),
               default='ok')

def summarize_dns(domain, hostname, dkim_selector, now=None):
    now = now if now is not None else time.monotonic()
    cached = _summary_cache.get(domain.name)
    if cached and cached[0] > now:
        return cached[1]
    status = _worst_status(run_dns_check(domain, hostname, dkim_selector))
    _summary_cache[domain.name] = (now + _SUMMARY_TTL, status)
    return status
