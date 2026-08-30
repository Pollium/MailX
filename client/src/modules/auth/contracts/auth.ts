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
