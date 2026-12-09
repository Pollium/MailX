import { OpenAccount } from '@/modules/auth/contracts/auth';
import { validateNewAccount, validateSignIn } from '@/modules/auth/utils/signInForm';
import { describe, expect, it } from 'vitest';

const open = (email: string, expired = false): OpenAccount => ({ slot: 0, email, expired, user: null });

describe('sign in form', () => {
    it('needs an email and a password', () => {
        expect(validateSignIn({ email: 'ana', password: '' }).success).toBe(false);
        expect(validateSignIn({ email: 'ana@ejemplo.com', password: 'x' }).success).toBe(true);
    });

    it('refuses an account that is already open', () => {
        const validate = validateNewAccount([open('Ana@ejemplo.com')]);
        const result = validate({ email: ' ana@ejemplo.com ', password: 'x' });
        expect(result.success).toBe(false);
        expect(!result.success && result.errors[0]?.path).toBe('$input.email');
    });

    it('lets an expired account sign in again', () => {
        expect(validateNewAccount([open('ana@ejemplo.com', true)])({ email: 'ana@ejemplo.com', password: 'x' }).success).toBe(true);
    });
});
