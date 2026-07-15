import { object, string, nullable, optional, pipe, minLength } from 'valibot';
import type { InferOutput } from 'valibot';

export const RelaySchema = object({
    name: string(),
    smtp: nullable(string()),
    comment: nullable(string()),
});
export type Relay = InferOutput<typeof RelaySchema>;

export const CreateRelaySchema = object({
    name: pipe(string(), minLength(1, 'Dominio del relay requerido')),
    smtp: optional(string()),
    comment: optional(string()),
});
export type CreateRelayInput = InferOutput<typeof CreateRelaySchema>;

export const UpdateRelaySchema = object({
    smtp: optional(string()),
    comment: optional(string()),
});
export type UpdateRelayInput = InferOutput<typeof UpdateRelaySchema>;
