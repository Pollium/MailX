
export interface DnsRecordFields {
    host: string;
    fqdn: string;
    type: string;
    ttl: number | null;
    priority: number | null;
    value: string;
}

function stripTrailingDot(name: string): string {
    return name.endsWith('.') ? name.slice(0, -1) : name;
}

function toHost(fqdn: string, domain: string): string {
    if (fqdn === domain) return '@';
    const suffix = `.${domain}`;
    if (fqdn.endsWith(suffix)) return fqdn.slice(0, -suffix.length);
    return fqdn;
}

export function parseZoneRecord(
    line: string,
    domain: string,
): DnsRecordFields | null {
    const trimmed = line.trim();
    if (!trimmed) return null;

    const match = trimmed.match(
        /^(\S+)\s+(?:(\d+)\s+)?IN\s+([A-Z]+)\s+(.+)$/,
    );
    if (!match) return null;

    const [, rawName, rawTtl, rawType, rest] = match;
    const fqdn = stripTrailingDot(rawName ?? '');
    const type = rawType ?? '';
    const ttl = rawTtl ? Number(rawTtl) : null;

    let priority: number | null = null;
    let value = (rest ?? '').trim();

    if (type === 'MX') {
        const mx = value.match(/^(\d+)\s+(.+)$/);
        if (mx) {
            priority = Number(mx[1]);
            value = stripTrailingDot((mx[2] ?? '').trim());
        }
    } else if (type === 'TXT') {
        const parts = value.match(/"([^"]*)"/g);
        if (parts) {
            value = parts.map((p) => p.slice(1, -1)).join('');
        }
    } else {
        value = stripTrailingDot(value);
    }

    return { host: toHost(fqdn, domain), fqdn, type, ttl, priority, value };
}
