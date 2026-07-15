import { object, string, array, number, boolean, picklist, record, nullable, optional } from 'valibot';
import type { InferOutput } from 'valibot';

export const ServiceStatusSchema = object({
    name: string(),
    status: picklist(['up', 'down']),
    detail: optional(string()),
});
export type ServiceStatus = InferOutput<typeof ServiceStatusSchema>;

export const ServicesSchema = object({ services: array(ServiceStatusSchema) });
export type Services = InferOutput<typeof ServicesSchema>;

export const RspamdStatsSchema = object({
    scanned: optional(nullable(number())),
    learned: optional(nullable(number())),
    actions: optional(record(string(), number())),
    uptime: optional(nullable(number())),
    version: optional(nullable(string())),
});
export type RspamdStats = InferOutput<typeof RspamdStatsSchema>;

export const RspamdSchema = object({
    available: boolean(),
    stats: optional(RspamdStatsSchema),
});
export type Rspamd = InferOutput<typeof RspamdSchema>;
