import { z } from 'zod';

import { dateString } from './zod-helpers.js';

export const userSchema = z.object({
    email: z.string(),
    comment: z.string().nullable(),
    quotaBytes: z.number().int(),
    quotaBytesUsed: z.number().int(),
    globalAdmin: z.boolean(),
    enabled: z.boolean(),
    changePwNextLogin: z.boolean(),
    enableImap: z.boolean(),
    enablePop: z.boolean(),
    allowSpoofing: z.boolean(),
    forwardEnabled: z.boolean(),
    forwardDestination: z.array(z.string()),
    forwardKeep: z.boolean(),
    replyEnabled: z.boolean(),
    replySubject: z.string().nullable(),
    replyBody: z.string().nullable(),
    replyStartdate: z.string().nullable(),
    replyEnddate: z.string().nullable(),
    displayedName: z.string().nullable(),
    spamEnabled: z.boolean(),
    spamMarkAsRead: z.boolean(),
    spamThreshold: z.number().int(),
});
export type User = z.infer<typeof userSchema>;

export const createUserSchema = z
    .object({
        email: z.string().email('Email inválido'),
        rawPassword: z.string().min(1, 'La contraseña es obligatoria'),
        comment: z.string().optional(),
        quotaBytes: z.coerce.number().int().min(0).optional(),
        globalAdmin: z.boolean().default(false),
        enabled: z.boolean().default(true),
        changePwNextLogin: z.boolean().default(false),
        enableImap: z.boolean().default(true),
        enablePop: z.boolean().default(true),
        allowSpoofing: z.boolean().default(false),
        forwardEnabled: z.boolean().default(false),
        forwardDestination: z.array(z.string().email()).default([]),
        forwardKeep: z.boolean().default(true),
        replyEnabled: z.boolean().default(false),
        replySubject: z.string().optional(),
        replyBody: z.string().optional(),
        replyStartdate: dateString.optional(),
        replyEnddate: dateString.optional(),
        displayedName: z.string().optional(),
        spamEnabled: z.boolean().default(true),
        spamMarkAsRead: z.boolean().default(false),
        spamThreshold: z.coerce.number().int().min(0).max(100).optional(),
    })
    .refine((d) => !d.forwardEnabled || d.forwardDestination.length > 0, {
        message: 'forwardDestination es obligatorio cuando forwardEnabled está activo',
        path: ['forwardDestination'],
    });
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
    rawPassword: z.string().min(1).optional(),
    comment: z.string().optional(),
    quotaBytes: z.coerce.number().int().min(0).optional(),
    globalAdmin: z.boolean().optional(),
    enabled: z.boolean().optional(),
    changePwNextLogin: z.boolean().optional(),
    enableImap: z.boolean().optional(),
    enablePop: z.boolean().optional(),
    allowSpoofing: z.boolean().optional(),
    forwardEnabled: z.boolean().optional(),
    forwardDestination: z.array(z.string().email()).optional(),
    forwardKeep: z.boolean().optional(),
    replyEnabled: z.boolean().optional(),
    replySubject: z.string().optional(),
    replyBody: z.string().optional(),
    replyStartdate: dateString.optional(),
    replyEnddate: dateString.optional(),
    displayedName: z.string().optional(),
    spamEnabled: z.boolean().optional(),
    spamMarkAsRead: z.boolean().optional(),
    spamThreshold: z.coerce.number().int().min(0).max(100).optional(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
