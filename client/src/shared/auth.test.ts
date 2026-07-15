import { describe, it, expect } from 'vitest';
import { loginSchema, sessionUserSchema } from '@/shared/auth';

describe('loginSchema', () => {
    it('acepta credenciales válidas', () => {
        const result = loginSchema.safeParse({
            email: 'admin@example.com',
            password: 'secret',
        });
        expect(result.success).toBe(true);
    });

    it('rechaza un email mal formado con el mensaje en español', () => {
        const result = loginSchema.safeParse({ email: 'no-es-email', password: 'x' });
        expect(result.success).toBe(false);
        if (!result.success) {
            const emailIssue = result.error.issues.find((i) => i.path[0] === 'email');
            expect(emailIssue?.message).toBe('Email inválido');
        }
    });

    it('rechaza una contraseña vacía', () => {
        const result = loginSchema.safeParse({ email: 'a@b.c', password: '' });
        expect(result.success).toBe(false);
        if (!result.success) {
            const pwIssue = result.error.issues.find((i) => i.path[0] === 'password');
            expect(pwIssue?.message).toBe('La contraseña es obligatoria');
        }
    });
});

describe('sessionUserSchema', () => {
    it('aplica mustChangePassword=false por defecto cuando el backend lo omite', () => {
        const result = sessionUserSchema.safeParse({
            email: 'user@example.com',
            role: 'user',
            managedDomains: [],
        });
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.mustChangePassword).toBe(false);
        }
    });

    it('respeta mustChangePassword=true cuando viene en la respuesta', () => {
        const result = sessionUserSchema.safeParse({
            email: 'user@example.com',
            role: 'global_admin',
            managedDomains: [],
            mustChangePassword: true,
        });
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.mustChangePassword).toBe(true);
        }
    });

    it('rechaza un role fuera del enum permitido', () => {
        const result = sessionUserSchema.safeParse({
            email: 'user@example.com',
            role: 'superuser',
            managedDomains: [],
        });
        expect(result.success).toBe(false);
    });
});
