export interface DnsRecordFields{
    host: string;
    fqdn: string;
    type: string;
    ttl: number | null;
    priority: number | null;
    value: string;
}

const RECORD = /^(\S+)\s+(?:(\d+)\s+)?IN\s+([A-Z]+)\s+(.+)$/;
const MX = /^(\d+)\s+(.+)$/;
const QUOTED = /"([^"]*)"/g;

const withoutDot = (name: string): string => name.endsWith('.') ? name.slice(0, -1) : name;

const hostOf = (fqdn: string, domain: string): string => {
    if(fqdn === domain) return '@';
    return fqdn.endsWith(`.${domain}`) ? fqdn.slice(0, -domain.length - 1) : fqdn;
};

const valueOf = (type: string, raw: string): Pick<DnsRecordFields, 'priority' | 'value'> => {
    if(type === 'MX'){
        const mx = MX.exec(raw);
        return mx === null ? { priority: null, value: raw } : { priority: Number(mx[1]), value: withoutDot((mx[2] ?? '').trim()) };
    }
    if(type === 'TXT'){
        const parts = raw.match(QUOTED);
        return { priority: null, value: parts === null ? raw : parts.map((part) => part.slice(1, -1)).join('') };
    }
    return { priority: null, value: withoutDot(raw) };
};

export const parseZoneRecord = (line: string, domain: string): DnsRecordFields | null => {
    const match = RECORD.exec(line.trim());
    if(match === null) return null;

    const [, name = '', ttl, type = '', rest = ''] = match;
    const fqdn = withoutDot(name);
    return { host: hostOf(fqdn, domain), fqdn, type, ttl: ttl === undefined ? null : Number(ttl), ...valueOf(type, rest.trim()) };
};
