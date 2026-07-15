import { object, string, pipe, email, minLength } from 'valibot';
import type { InferOutput } from 'valibot';

// Login de Mailu: email + contraseña.
export const LoginSchema = object({
    email: pipe(string(), email('Email inválido')),
    password: pipe(string(), minLength(1, 'La contraseña es obligatoria')),
});

export type LoginInput = InferOutput<typeof LoginSchema>;

export type Role = 'global_admin' | 'domain_manager' | 'user';

export interface SessionUser {
    email: string;
    role: Role;
    managedDomains: string[];
    mustChangePassword?: boolean;
}

export const hasPanelAccess = (u?: Pick<SessionUser, 'role'> | null): boolean =>
    u?.role === 'global_admin' || u?.role === 'domain_manager';
