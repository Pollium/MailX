import { z } from 'zod';

export const serviceStatusSchema = z.object({
    name: z.string(),
    status: z.enum(['up', 'down']),
    detail: z.string().optional(),
});
export type ServiceStatus = z.infer<typeof serviceStatusSchema>;

export const servicesSchema = z.object({
    services: z.array(serviceStatusSchema),
});
export type Services = z.infer<typeof servicesSchema>;

export const rspamdStatsSchema = z.object({
    scanned: z.number().nullable().optional(),
    learned: z.number().nullable().optional(),
    actions: z.record(z.string(), z.number()).optional(),
    uptime: z.number().nullable().optional(),
    version: z.string().nullable().optional(),
});
export type RspamdStats = z.infer<typeof rspamdStatsSchema>;

export const rspamdSchema = z.object({
    available: z.boolean(),
    stats: rspamdStatsSchema.optional(),
});
export type Rspamd = z.infer<typeof rspamdSchema>;
