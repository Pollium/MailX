import { z } from 'zod';

export const tokenSchema = z.object({
    id: z.string(),
    email: z.string(),
    comment: z.string().nullable(),
    authorizedIps: z.array(z.string()),
    createdAt: z.string().nullable(),
    updatedAt: z.string().nullable(),
});
export type Token = z.infer<typeof tokenSchema>;

export const createTokenSchema = z.object({
    email: z.string().email('Email del usuario requerido'),
    comment: z.string().optional(),
    authorizedIps: z.array(z.string()).default([]),
});
export type CreateTokenInput = z.infer<typeof createTokenSchema>;

export const createdTokenSchema = tokenSchema.extend({
    token: z.string(),
});
export type CreatedToken = z.infer<typeof createdTokenSchema>;

export const updateTokenSchema = z.object({
    comment: z.string().optional(),
    authorizedIps: z.array(z.string()).optional(),
});
export type UpdateTokenInput = z.infer<typeof updateTokenSchema>;
