import { object, string, pipe, email, minLength } from 'valibot';
import type { InferOutput } from 'valibot';

export const SignInSchema = object({
    email: pipe(string(), email('Enter a valid email address')),
    password: pipe(string(), minLength(1, 'Password is required')),
});

export type SignInInput = InferOutput<typeof SignInSchema>;

export type Role = 'global_admin' | 'domain_manager' | 'user';

export interface SessionUser {
    email: string;
    role: Role;
    managedDomains: string[];
    mustChangePassword?: boolean;
}

export const hasPanelAccess = (u?: Pick<SessionUser, 'role'> | null): boolean =>
    u?.role === 'global_admin' || u?.role === 'domain_manager';

// Varias cuentas por navegador (spa/bundle.py). Cada cuenta ocupa una posición
// estable: cerrar una deja un hueco en vez de mover las demás.
export const ACCOUNT_HEADER = 'X-Mailu-Account';
export const NEW_ACCOUNT = 'new';

export interface OpenAccount {
    slot: number;
    email: string;
    // La sesión de esa cuenta caducó o se invalidó (p. ej. cambio de contraseña).
    expired: boolean;
    user: SessionUser | null;
}

export interface AccountsResponse {
    accounts: OpenAccount[];
    max: number;
}

export interface UnreadResponse {
    unread: { slot: number; unread: number | null }[];
}

export type LoginResponse = SessionUser & { slot?: number };
