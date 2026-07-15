import { describe, expect, it } from 'vitest';

import { parseZoneRecord } from '@/modules/domains/utils/dnsRecord';

const DOMAIN = 'monomolde.com';

describe('parseZoneRecord', () => {
    it('parsea MX con prioridad aparte y host sin punto final', () => {
        const r = parseZoneRecord(
            'monomolde.com. 600 IN MX 10 mail.rodyherrera.com.',
            DOMAIN,
        );
        expect(r).toEqual({
            host: '@',
            fqdn: 'monomolde.com',
            type: 'MX',
            ttl: 600,
            priority: 10,
            value: 'mail.rodyherrera.com',
        });
    });

    it('parsea SPF (TXT en la raíz) quitando las comillas externas', () => {
        const r = parseZoneRecord(
            'monomolde.com. 600 IN TXT "v=spf1 mx a:mail.rodyherrera.com ~all"',
            DOMAIN,
        );
        expect(r?.type).toBe('TXT');
        expect(r?.host).toBe('@');
        expect(r?.priority).toBeNull();
        expect(r?.value).toBe('v=spf1 mx a:mail.rodyherrera.com ~all');
    });

    it('parsea DKIM con host relativo (selector._domainkey)', () => {
        const r = parseZoneRecord(
            'dkim._domainkey.monomolde.com. 600 IN TXT "v=DKIM1; k=rsa; p=ABC123"',
            DOMAIN,
        );
        expect(r?.host).toBe('dkim._domainkey');
        expect(r?.value).toBe('v=DKIM1; k=rsa; p=ABC123');
    });

    it('parsea DMARC con host relativo (_dmarc)', () => {
        const r = parseZoneRecord(
            '_dmarc.monomolde.com. 600 IN TXT "v=DMARC1; p=reject; adkim=s; aspf=s"',
            DOMAIN,
        );
        expect(r?.host).toBe('_dmarc');
        expect(r?.value).toBe('v=DMARC1; p=reject; adkim=s; aspf=s');
    });

    it('concatena un TXT troceado en varias comillas', () => {
        const r = parseZoneRecord(
            'dkim._domainkey.monomolde.com. 600 IN TXT "v=DKIM1; p=AAA" "BBB"',
            DOMAIN,
        );
        expect(r?.value).toBe('v=DKIM1; p=AAABBB');
    });

    it('devuelve null para líneas vacías o no reconocidas', () => {
        expect(parseZoneRecord('', DOMAIN)).toBeNull();
        expect(parseZoneRecord('basura sin formato', DOMAIN)).toBeNull();
    });
});
