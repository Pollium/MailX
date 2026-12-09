import { validatePasswordForm } from '@/modules/settings/utils/passwordForm';
import { describe, expect, it } from 'vitest';

const form = { currentPassword: 'actual123', newPassword: 'nuevaClave1', confirmPassword: 'nuevaClave1' };

const fieldsOf = (result: ReturnType<typeof validatePasswordForm>): string[] =>
    result.success ? [] : result.errors.map((error) => error.path);

describe('validatePasswordForm', () => {
    it('accepts a new password typed twice', () => {
        expect(validatePasswordForm(form).success).toBe(true);
    });

    it('puts a mismatch on confirmPassword', () => {
        const result = validatePasswordForm({ ...form, confirmPassword: 'otraCosa' });
        expect(fieldsOf(result)).toEqual(['$input.confirmPassword']);
        expect(result.success ? '' : result.errors[0]?.description).toBe('No coincide con la nueva contraseña.');
    });

    it('refuses a new password shorter than eight characters', () => {
        expect(fieldsOf(validatePasswordForm({ ...form, newPassword: 'corta', confirmPassword: 'corta' }))).toEqual(['$input.newPassword']);
    });

    it('requires the current password', () => {
        expect(fieldsOf(validatePasswordForm({ ...form, currentPassword: '' }))).toEqual(['$input.currentPassword']);
    });
});
