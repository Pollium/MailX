import { describe, it, expect } from 'vitest';
import { changePasswordFormSchema } from '@/shared/settings';

const base = {
    currentPassword: 'actual123',
    newPassword: 'nuevaClave1',
    confirmPassword: 'nuevaClave1',
};

describe('changePasswordFormSchema', () => {
    it('acepta cuando newPassword y confirmPassword coinciden', () => {
        const result = changePasswordFormSchema.safeParse(base);
        expect(result.success).toBe(true);
    });

    it('rechaza cuando la confirmación no coincide, apuntando a confirmPassword', () => {
        const result = changePasswordFormSchema.safeParse({
            ...base,
            confirmPassword: 'otraCosa',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            const issue = result.error.issues.find(
                (i) => i.path[0] === 'confirmPassword',
            );
            expect(issue?.message).toBe('Las contraseñas no coinciden.');
        }
    });

    it('rechaza newPassword de menos de 8 caracteres', () => {
        const result = changePasswordFormSchema.safeParse({
            currentPassword: 'actual123',
            newPassword: 'corta',
            confirmPassword: 'corta',
        });
        expect(result.success).toBe(false);
        if (!result.success) {
            const issue = result.error.issues.find((i) => i.path[0] === 'newPassword');
            expect(issue?.message).toBe('Mínimo 8 caracteres');
        }
    });

    it('rechaza currentPassword vacío', () => {
        const result = changePasswordFormSchema.safeParse({
            ...base,
            currentPassword: '',
        });
        expect(result.success).toBe(false);
    });
});
