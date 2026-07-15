import { object, string, optional, pipe, minLength } from 'valibot';
import type { InferOutput } from 'valibot';

export const AlternativeSchema = object({
    name: string(),
    domain: string(),
});
export type Alternative = InferOutput<typeof AlternativeSchema>;

export const CreateAlternativeSchema = object({
    name: pipe(string(), minLength(1, 'FQDN del alternativo requerido')),
    domain: pipe(string(), minLength(1, 'Dominio primario requerido')),
});
export type CreateAlternativeInput = InferOutput<typeof CreateAlternativeSchema>;

export const UpdateAlternativeSchema = object({
    domain: optional(string()),
});
export type UpdateAlternativeInput = InferOutput<typeof UpdateAlternativeSchema>;
