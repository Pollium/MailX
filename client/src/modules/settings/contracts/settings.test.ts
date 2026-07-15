import { describe, it, expect } from 'vitest';
import { safeParse } from 'valibot';
import { ChangePasswordFormSchema } from '@/modules/settings/contracts/settings';

const base = {
    currentPassword: 'actual123',
    newPassword: 'nuevaClave1',
    confirmPassword: 'nuevaClave1',
};

describe('ChangePasswordFormSchema', () => {
    it('acepta cuando newPassword y confirmPassword coinciden', () => {
        const result = safeParse(ChangePasswordFormSchema, base);
        expect(result.success).toBe(true);
    });

    it('rechaza cuando la confirmación no coincide, apuntando a confirmPassword', () => {
        const result = safeParse(ChangePasswordFormSchema, {
            ...base,
            confirmPassword: 'otraCosa',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            const issue = result.issues.find(
                (i) => i.path?.[0]?.key === 'confirmPassword',
            );
            expect(issue?.message).toBe('Las contraseñas no coinciden.');
        }
    });

    it('rechaza newPassword de menos de 8 caracteres', () => {
        const result = safeParse(ChangePasswordFormSchema, {
            currentPassword: 'actual123',
            newPassword: 'corta',
            confirmPassword: 'corta',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            const issue = result.issues.find((i) => i.path?.[0]?.key === 'newPassword');
            expect(issue?.message).toBe('Mínimo 8 caracteres');
        }
    });

    it('rechaza currentPassword vacío', () => {
        const result = safeParse(ChangePasswordFormSchema, {
            ...base,
            currentPassword: '',
        });
        expect(result.success).toBe(false);
    });
});
