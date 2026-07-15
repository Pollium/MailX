import { object, string, array, nullable, optional, pipe, email } from 'valibot';
import type { InferOutput } from 'valibot';

export const TokenSchema = object({
    id: string(),
    email: string(),
    comment: nullable(string()),
    authorizedIps: array(string()),
    createdAt: nullable(string()),
    updatedAt: nullable(string()),
});
export type Token = InferOutput<typeof TokenSchema>;

export const CreateTokenSchema = object({
    email: pipe(string(), email('Email del usuario requerido')),
    comment: optional(string()),
    authorizedIps: optional(array(string()), []),
});
export type CreateTokenInput = InferOutput<typeof CreateTokenSchema>;

export const CreatedTokenSchema = object({ ...TokenSchema.entries, token: string() });
export type CreatedToken = InferOutput<typeof CreatedTokenSchema>;

export const UpdateTokenSchema = object({
    comment: optional(string()),
    authorizedIps: optional(array(string())),
});
export type UpdateTokenInput = InferOutput<typeof UpdateTokenSchema>;
