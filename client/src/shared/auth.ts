import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(1, 'La contraseña es obligatoria'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const roleSchema = z.enum(['global_admin', 'domain_manager', 'user']);
export type Role = z.infer<typeof roleSchema>;

export const sessionUserSchema = z.object({
    email: z.string().email(),
    role: roleSchema,
    managedDomains: z.array(z.string()),
    mustChangePassword: z.boolean().optional().default(false),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const hasPanelAccess = (
    u?: Pick<SessionUser, 'role'> | null,
): boolean => u?.role === 'global_admin' || u?.role === 'domain_manager';
