import { z } from 'zod';

export const domainDnsSchema = z
    .object({
        mx: z.string(),
        spf: z.string(),
        dkim: z.string(),
        dmarc: z.string(),
        dmarcReport: z.string(),
        tlsa: z.array(z.string()),
        autoconfig: z.array(z.string()),
    })
    .partial();
export type DomainDns = z.infer<typeof domainDnsSchema>;

export const domainSchema = z.object({
    name: z.string(),
    comment: z.string().nullable(),
    maxUsers: z.number().int(),
    maxAliases: z.number().int(),
    maxQuotaBytes: z.number().int(),
    signupEnabled: z.boolean(),
    alternatives: z.array(z.string()),
    managers: z.array(z.string()),
    dns: domainDnsSchema.optional(),
});
export type Domain = z.infer<typeof domainSchema>;

export const createDomainSchema = z.object({
    name: z.string().min(1, 'FQDN requerido'),
    comment: z.string().optional(),
    maxUsers: z.coerce.number().int().min(-1).default(-1),
    maxAliases: z.coerce.number().int().min(-1).default(-1),
    maxQuotaBytes: z.coerce.number().int().min(0).default(0),
    signupEnabled: z.boolean().default(false),
});
export type CreateDomainInput = z.infer<typeof createDomainSchema>;

export const updateDomainSchema = createDomainSchema.partial().omit({ name: true });
export type UpdateDomainInput = z.infer<typeof updateDomainSchema>;

export const dnsCheckStatusSchema = z.enum(['ok', 'mismatch', 'missing', 'error']);
export type DnsCheckStatus = z.infer<typeof dnsCheckStatusSchema>;

export const dnsCheckItemSchema = z.object({
    type: z.string(),
    label: z.string(),
    expected: z.string().nullable(),
    found: z.string().nullable(),
    status: dnsCheckStatusSchema,
});
export type DnsCheckItem = z.infer<typeof dnsCheckItemSchema>;

export const dnsCheckSchema = z.object({
    checks: z.array(dnsCheckItemSchema),
});
export type DnsCheckResult = z.infer<typeof dnsCheckSchema>;

export const dnsSummaryItemSchema = z.object({
    name: z.string(),
    status: dnsCheckStatusSchema,
});
export type DnsSummaryItem = z.infer<typeof dnsSummaryItemSchema>;
