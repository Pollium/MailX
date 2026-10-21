import {
    object,
    string,
    boolean,
    number,
    array,
    nullable,
    optional,
    pipe,
    integer,
    email,
    minValue,
    maxValue,
    minLength,
    regex,
    forward,
    check,
} from 'valibot';
import type { InferOutput } from 'valibot';
import { MIN_PASSWORD_LEN } from '@/shared/config/constants';

// Port valibot de shared/settings.ts (zod). Mantiene los mismos campos y mensajes.

export const MySettingsSchema = object({
    email: string(),
    displayedName: nullable(string()),
    forwardEnabled: boolean(),
    forwardDestination: array(string()),
    forwardKeep: boolean(),
    replyEnabled: boolean(),
    replySubject: nullable(string()),
    replyBody: nullable(string()),
    replyStartdate: nullable(string()),
    replyEnddate: nullable(string()),
    spamEnabled: boolean(),
    spamThreshold: pipe(number(), integer()),
    quotaBytes: pipe(number(), integer()),
    quotaBytesUsed: pipe(number(), integer()),
});
export type MySettings = InferOutput<typeof MySettingsSchema>;

// dateString: mismo patrón YYYY-MM-DD que shared/zod-helpers.
const dateString = pipe(string(), regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato esperado YYYY-MM-DD'));

export const UpdateMySettingsSchema = object({
    displayedName: optional(string()),
    forwardEnabled: optional(boolean()),
    forwardDestination: optional(array(pipe(string(), email()))),
    forwardKeep: optional(boolean()),
    replyEnabled: optional(boolean()),
    replySubject: optional(string()),
    replyBody: optional(string()),
    // null borra la fecha (el servidor la guarda como None).
    replyStartdate: optional(nullable(dateString)),
    replyEnddate: optional(nullable(dateString)),
    spamEnabled: optional(boolean()),
    spamThreshold: optional(pipe(number(), integer(), minValue(0), maxValue(100))),
});
export type UpdateMySettingsInput = InferOutput<typeof UpdateMySettingsSchema>;

export const ChangePasswordSchema = object({
    currentPassword: pipe(string(), minLength(1)),
    newPassword: pipe(string(), minLength(MIN_PASSWORD_LEN, `Mínimo ${MIN_PASSWORD_LEN} caracteres`)),
});
export type ChangePasswordInput = InferOutput<typeof ChangePasswordSchema>;

export const ChangePasswordFormSchema = pipe(
    object({
        ...ChangePasswordSchema.entries,
        confirmPassword: pipe(string(), minLength(1, 'Confirma la nueva contraseña.')),
    }),
    forward(
        check((input) => input.confirmPassword === input.newPassword, 'Las contraseñas no coinciden.'),
        ['confirmPassword'],
    ),
);
export type ChangePasswordFormInput = InferOutput<typeof ChangePasswordFormSchema>;
