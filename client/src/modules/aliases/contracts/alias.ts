import { object, string, array, boolean, nullable, optional, pipe, email, minLength } from 'valibot';
import type { InferOutput } from 'valibot';

export const AliasSchema = object({
    email: string(),
    destination: array(string()),
    comment: nullable(string()),
    wildcard: boolean(),
});
export type Alias = InferOutput<typeof AliasSchema>;

export const CreateAliasSchema = object({
    email: pipe(string(), minLength(1, 'Email del alias requerido')),
    destination: pipe(
        array(pipe(string(), email('Destino inválido'))),
        minLength(1, 'Al menos un destino'),
    ),
    comment: optional(string()),
    wildcard: optional(boolean(), false),
});
export type CreateAliasInput = InferOutput<typeof CreateAliasSchema>;

export const UpdateAliasSchema = object({
    destination: optional(pipe(
        array(pipe(string(), email('Destino inválido'))),
        minLength(1, 'Al menos un destino'),
    )),
    comment: optional(string()),
    wildcard: optional(boolean()),
});
export type UpdateAliasInput = InferOutput<typeof UpdateAliasSchema>;
