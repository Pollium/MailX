import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export interface DomainDns{
    mx: string | null;
    spf: string | null;
    dkim: string | null;
    dmarc: string | null;
    dmarcReport: string | null;
    tlsa: string[] | null;
    autoconfig: string[] | null;
}

export interface Domain{
    name: string;
    comment: string | null;
    maxUsers: number;
    maxAliases: number;
    maxQuotaBytes: number;
    signupEnabled: boolean;
    alternatives: string[];
    managers: string[];
    dns: DomainDns;
}

export interface DomainInput{
    name: string & tags.MinLength<1>;
    comment: string;
    maxUsers: number & tags.Type<'int32'> & tags.Minimum<-1>;
    maxAliases: number & tags.Type<'int32'> & tags.Minimum<-1>;
    maxQuotaBytes: number & tags.Type<'int64'> & tags.Minimum<0>;
    signupEnabled: boolean;
}

export type DnsCheckStatus = 'ok' | 'mismatch' | 'missing' | 'error';

export interface DnsCheckItem{
    type: string;
    label: string;
    expected: string | null;
    found: string | null;
    status: DnsCheckStatus;
}

export interface DnsCheck{
    checks: DnsCheckItem[];
}

export interface DnsSummaryItem{
    name: string;
    status: DnsCheckStatus;
}

export const domainRoutes = {
    list: get<Domain[]>('/domains'),
    dnsSummary: get<DnsSummaryItem[]>('/domains/dns-summary'),
    get: get<Domain>('/domains/:name'),
    create: post<DomainInput>('/domains'),
    update: patch<DomainInput>('/domains/:name'),
    remove: del('/domains/:name'),
    regenerateDkim: post<never>('/domains/:name/dkim'),
    dnsCheck: get<DnsCheck>('/domains/:name/dns-check'),
    zonefile: get<Blob>('/domains/:name/zonefile')
};

export const DomainErrors = defineErrors({
    domain: 'Domain',
    causes: {
        NotFound: 404,
        Exists: 409
    }
});
