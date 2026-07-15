import {
    object,
    string,
    number,
    boolean,
    array,
    nullable,
    optional,
    pipe,
    email,
    minLength,
    integer,
    minValue,
    maxValue,
    picklist,
    partial,
} from 'valibot';
import type { InferOutput } from 'valibot';

export const FetchProtocolSchema = picklist(['imap', 'pop3']);
export type FetchProtocol = InferOutput<typeof FetchProtocolSchema>;

export const FetchSchema = object({
    id: number(),
    userEmail: string(),
    protocol: FetchProtocolSchema,
    host: string(),
    port: number(),
    tls: boolean(),
    username: string(),
    keep: boolean(),
    scan: boolean(),
    folders: array(string()),
    lastCheck: nullable(string()),
    error: nullable(string()),
});
export type Fetch = InferOutput<typeof FetchSchema>;

export const CreateFetchSchema = object({
    userEmail: pipe(string(), email('Email del usuario requerido')),
    protocol: FetchProtocolSchema,
    host: pipe(string(), minLength(1, 'Host requerido')),
    port: pipe(number(), integer(), minValue(1), maxValue(65535)),
    tls: optional(boolean(), false),
    username: pipe(string(), minLength(1, 'Usuario requerido')),
    password: pipe(string(), minLength(1, 'Contraseña requerida')),
    keep: optional(boolean(), false),
    scan: optional(boolean(), false),
    folders: optional(array(string()), []),
});
export type CreateFetchInput = InferOutput<typeof CreateFetchSchema>;

export const UpdateFetchSchema = object({
    ...partial(CreateFetchSchema).entries,
    password: optional(string()),
});
export type UpdateFetchInput = InferOutput<typeof UpdateFetchSchema>;
