import { z } from 'zod';

export const fetchProtocolSchema = z.enum(['imap', 'pop3']);
export type FetchProtocol = z.infer<typeof fetchProtocolSchema>;

export const fetchSchema = z.object({
    id: z.number(),
    userEmail: z.string(),
    protocol: fetchProtocolSchema,
    host: z.string(),
    port: z.number(),
    tls: z.boolean(),
    username: z.string(),
    keep: z.boolean(),
    scan: z.boolean(),
    folders: z.array(z.string()),
    lastCheck: z.string().nullable(),
    error: z.string().nullable(),
});
export type Fetch = z.infer<typeof fetchSchema>;

export const createFetchSchema = z.object({
    userEmail: z.string().email('Email del usuario requerido'),
    protocol: fetchProtocolSchema,
    host: z.string().min(1, 'Host requerido'),
    port: z.coerce.number().int().min(1).max(65535),
    tls: z.boolean().default(false),
    username: z.string().min(1, 'Usuario requerido'),
    password: z.string().min(1, 'Contraseña requerida'),
    keep: z.boolean().default(false),
    scan: z.boolean().default(false),
    folders: z.array(z.string()).optional(),
});
export type CreateFetchInput = z.infer<typeof createFetchSchema>;

export const updateFetchSchema = createFetchSchema.partial().extend({
    password: z.string().optional(),
});
export type UpdateFetchInput = z.infer<typeof updateFetchSchema>;
