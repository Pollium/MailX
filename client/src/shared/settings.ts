import { z } from 'zod';

import { dateString, MIN_PASSWORD_LEN } from './zod-helpers.js';

export const mySettingsSchema = z.object({
    email: z.string(),
    displayedName: z.string().nullable(),
    forwardEnabled: z.boolean(),
    forwardDestination: z.array(z.string()),
    forwardKeep: z.boolean(),
    replyEnabled: z.boolean(),
    replySubject: z.string().nullable(),
    replyBody: z.string().nullable(),
    replyStartdate: z.string().nullable(),
    replyEnddate: z.string().nullable(),
    spamEnabled: z.boolean(),
    spamThreshold: z.number().int(),
    quotaBytes: z.number().int(),
    quotaBytesUsed: z.number().int(),
});
export type MySettings = z.infer<typeof mySettingsSchema>;

export const updateMySettingsSchema = z.object({
    displayedName: z.string().optional(),
    forwardEnabled: z.boolean().optional(),
    forwardDestination: z.array(z.string().email()).optional(),
    forwardKeep: z.boolean().optional(),
    replyEnabled: z.boolean().optional(),
    replySubject: z.string().optional(),
    replyBody: z.string().optional(),
    replyStartdate: dateString.optional(),
    replyEnddate: dateString.optional(),
    spamEnabled: z.boolean().optional(),
    spamThreshold: z.coerce.number().int().min(0).max(100).optional(),
});
export type UpdateMySettingsInput = z.infer<typeof updateMySettingsSchema>;

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(MIN_PASSWORD_LEN, `Mínimo ${MIN_PASSWORD_LEN} caracteres`),
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const changePasswordFormSchema = changePasswordSchema
    .extend({
        confirmPassword: z.string().min(1, 'Confirma la nueva contraseña.'),
    })
    .refine((data) => data.confirmPassword === data.newPassword, {
        message: 'Las contraseñas no coinciden.',
        path: ['confirmPassword'],
    });
export type ChangePasswordFormInput = z.infer<typeof changePasswordFormSchema>;
