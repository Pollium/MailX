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
    minValue,
    maxValue,
    integer,
    regex,
    forward,
    check,
} from 'valibot';
import type { InferOutput } from 'valibot';

// Fecha en formato YYYY-MM-DD (port de shared/zod-helpers.ts::dateString a valibot).
const dateString = pipe(string(), regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado YYYY-MM-DD'));

// Entidad tal cual la devuelve el backend en /users.
export const userSchema = object({
    email: string(),
    comment: nullable(string()),
    quotaBytes: number(),
    quotaBytesUsed: number(),
    globalAdmin: boolean(),
    enabled: boolean(),
    changePwNextLogin: boolean(),
    enableImap: boolean(),
    enablePop: boolean(),
    allowSpoofing: boolean(),
    forwardEnabled: boolean(),
    forwardDestination: array(string()),
    forwardKeep: boolean(),
    replyEnabled: boolean(),
    replySubject: nullable(string()),
    replyBody: nullable(string()),
    replyStartdate: nullable(string()),
    replyEnddate: nullable(string()),
    displayedName: nullable(string()),
    spamEnabled: boolean(),
    spamMarkAsRead: boolean(),
    spamThreshold: number(),
});
export type User = InferOutput<typeof userSchema>;

// Alta de usuario. Los números se coercionan en el componente (ver UserFormDialog),
// por eso aquí se validan ya como number. El refine cruzado (forwardEnabled =>
// forwardDestination no vacío) se porta con pipe(object, forward(check, path)).
export const createUserSchema = pipe(
    object({
        email: pipe(string(), email('Email inválido')),
        rawPassword: pipe(string(), minLength(1, 'La contraseña es obligatoria')),
        comment: optional(string()),
        quotaBytes: optional(pipe(number(), integer(), minValue(0))),
        globalAdmin: optional(boolean(), false),
        enabled: optional(boolean(), true),
        changePwNextLogin: optional(boolean(), false),
        enableImap: optional(boolean(), true),
        enablePop: optional(boolean(), true),
        allowSpoofing: optional(boolean(), false),
        forwardEnabled: optional(boolean(), false),
        forwardDestination: optional(array(pipe(string(), email())), []),
        forwardKeep: optional(boolean(), true),
        replyEnabled: optional(boolean(), false),
        replySubject: optional(string()),
        replyBody: optional(string()),
        replyStartdate: optional(dateString),
        replyEnddate: optional(dateString),
        displayedName: optional(string()),
        spamEnabled: optional(boolean(), true),
        spamMarkAsRead: optional(boolean(), false),
        spamThreshold: optional(pipe(number(), integer(), minValue(0), maxValue(100))),
    }),
    forward(
        check(
            (d) => !d.forwardEnabled || d.forwardDestination.length > 0,
            'forwardDestination es obligatorio cuando forwardEnabled está activo',
        ),
        ['forwardDestination'],
    ),
);
export type CreateUserInput = InferOutput<typeof createUserSchema>;
// Lo que se envía en el alta: globalAdmin solo lo puede mandar un admin global.
export type CreateUserPayload = Omit<CreateUserInput, 'globalAdmin'> & { globalAdmin?: boolean };

// Edición: todos los campos opcionales; sin refine (paridad con el edit del código previo).
export const updateUserSchema = object({
    // Vacío = no cambiar (el diálogo no la envía); minLength(1) impedía guardar.
    rawPassword: optional(string()),
    comment: optional(string()),
    quotaBytes: optional(pipe(number(), integer(), minValue(0))),
    globalAdmin: optional(boolean()),
    enabled: optional(boolean()),
    changePwNextLogin: optional(boolean()),
    enableImap: optional(boolean()),
    enablePop: optional(boolean()),
    allowSpoofing: optional(boolean()),
    forwardEnabled: optional(boolean()),
    forwardDestination: optional(array(pipe(string(), email()))),
    forwardKeep: optional(boolean()),
    replyEnabled: optional(boolean()),
    replySubject: optional(string()),
    replyBody: optional(string()),
    // null borra la fecha.
    replyStartdate: optional(nullable(dateString)),
    replyEnddate: optional(nullable(dateString)),
    displayedName: optional(string()),
    spamEnabled: optional(boolean()),
    spamMarkAsRead: optional(boolean()),
    spamThreshold: optional(pipe(number(), integer(), minValue(0), maxValue(100))),
});
export type UpdateUserInput = InferOutput<typeof updateUserSchema>;
