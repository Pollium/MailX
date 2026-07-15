import { z } from 'zod';

export const relaySchema = z.object({
    name: z.string(),
    smtp: z.string().nullable(),
    comment: z.string().nullable(),
});
export type Relay = z.infer<typeof relaySchema>;

export const createRelaySchema = z.object({
    name: z.string().min(1, 'Dominio del relay requerido'),
    smtp: z.string().optional(),
    comment: z.string().optional(),
});
export type CreateRelayInput = z.infer<typeof createRelaySchema>;

export const updateRelaySchema = createRelaySchema.partial().omit({ name: true });
export type UpdateRelayInput = z.infer<typeof updateRelaySchema>;
