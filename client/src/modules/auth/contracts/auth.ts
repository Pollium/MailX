import { object, string, pipe, email, minLength } from 'valibot';
import type { InferOutput } from 'valibot';

// Login de Mailu: email + contraseña.
export const LoginSchema = object({
    email: pipe(string(), email('Email inválido')),
    password: pipe(string(), minLength(1, 'La contraseña es obligatoria')),
});

export type LoginInput = InferOutput<typeof LoginSchema>;

// Durante la coexistencia los tipos de sesión y el helper de rol siguen viviendo
// en shared/auth.ts (zod). Se re-exportan aquí para que el resto del módulo use
// SOLO @/modules/auth/contracts/auth como fuente. En la fase 05 se redefinen con
// valibot y se elimina la dependencia de @/shared.
export type { SessionUser, Role } from '@/shared';
export { hasPanelAccess } from '@/shared';
