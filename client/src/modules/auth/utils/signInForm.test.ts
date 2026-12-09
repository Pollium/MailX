import { OpenAccount, SignInInput } from '@/modules/auth/contracts/auth';
import { validateNewAccount, validateSignIn } from '@/modules/auth/utils/signInForm';
import { describe, expect, it } from 'vitest';

const open = (email: string, expired = false): OpenAccount => ({ slot: 0, email, expired, user: null });

const messagesOf = (input: SignInInput) => {
    const result = validateSignIn(input);
    return result.success ? [] : result.errors.map((error) => error.description);
};

describe('sign in form', () => {
    it('asks for what is missing in plain words', () => {
        expect(messagesOf({ email: '', password: '' })).toEqual(['Escribe tu email.', 'Escribe tu contraseña.']);
        expect(messagesOf({ email: 'ana', password: 'x' })).toEqual(['Ese email no parece válido.']);
    });

    it('accepts an email with spaces around it', () => {
        expect(validateSignIn({ email: ' ana@ejemplo.com ', password: 'x' }).success).toBe(true);
    });

    it('refuses an account that is already open', () => {
        const result = validateNewAccount([open('Ana@ejemplo.com')])({ email: ' ana@ejemplo.com ', password: 'x' });
        expect(result.success).toBe(false);
        expect(!result.success && result.errors[0]?.path).toBe('$input.email');
    });

    it('lets an expired account sign in again', () => {
        expect(validateNewAccount([open('ana@ejemplo.com', true)])({ email: 'ana@ejemplo.com', password: 'x' }).success).toBe(true);
    });
});
