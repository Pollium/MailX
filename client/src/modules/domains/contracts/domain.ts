import {
    object,
    string,
    number,
    boolean,
    array,
    nullable,
    optional,
    picklist,
    pipe,
    integer,
    minValue,
    minLength,
} from 'valibot';
import type { InferOutput } from 'valibot';

export const DomainDnsSchema = object({
    mx: optional(string()),
    spf: optional(string()),
    dkim: optional(string()),
    dmarc: optional(string()),
    dmarcReport: optional(string()),
    tlsa: optional(array(string())),
    autoconfig: optional(array(string())),
});
export type DomainDns = InferOutput<typeof DomainDnsSchema>;

export const DomainSchema = object({
    name: string(),
    comment: nullable(string()),
    maxUsers: number(),
    maxAliases: number(),
    maxQuotaBytes: number(),
    signupEnabled: boolean(),
    alternatives: array(string()),
    managers: array(string()),
    dns: optional(DomainDnsSchema),
});
export type Domain = InferOutput<typeof DomainSchema>;

export const CreateDomainSchema = object({
    name: pipe(string(), minLength(1, 'FQDN requerido')),
    comment: optional(string()),
    maxUsers: optional(pipe(number(), integer(), minValue(-1)), -1),
    maxAliases: optional(pipe(number(), integer(), minValue(-1)), -1),
    maxQuotaBytes: optional(pipe(number(), integer(), minValue(0)), 0),
    signupEnabled: optional(boolean(), false),
});
export type CreateDomainInput = InferOutput<typeof CreateDomainSchema>;

export const UpdateDomainSchema = object({
    comment: optional(string()),
    maxUsers: optional(pipe(number(), integer(), minValue(-1))),
    maxAliases: optional(pipe(number(), integer(), minValue(-1))),
    maxQuotaBytes: optional(pipe(number(), integer(), minValue(0))),
    signupEnabled: optional(boolean()),
});
export type UpdateDomainInput = InferOutput<typeof UpdateDomainSchema>;

export const DnsCheckStatusSchema = picklist(['ok', 'mismatch', 'missing', 'error']);
export type DnsCheckStatus = InferOutput<typeof DnsCheckStatusSchema>;

export const DnsCheckItemSchema = object({
    type: string(),
    label: string(),
    expected: nullable(string()),
    found: nullable(string()),
    status: DnsCheckStatusSchema,
});
export type DnsCheckItem = InferOutput<typeof DnsCheckItemSchema>;

export const DnsCheckResultSchema = object({
    checks: array(DnsCheckItemSchema),
});
export type DnsCheckResult = InferOutput<typeof DnsCheckResultSchema>;

export const DnsSummaryItemSchema = object({
    name: string(),
    status: DnsCheckStatusSchema,
});
export type DnsSummaryItem = InferOutput<typeof DnsSummaryItemSchema>;
