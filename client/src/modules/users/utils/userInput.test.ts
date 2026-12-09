import { inputOf, validateNewUser } from '@/modules/users/utils/userInput';
import { describe, expect, it } from 'vitest';

const messagesOf = (email: string, rawPassword: string) => {
    const result = validateNewUser({ ...inputOf(null), email, rawPassword });
    return result.success ? [] : result.errors.map((error) => error.description);
};

describe('validateNewUser', () => {
    it('asks for the address and the password', () => {
        expect(messagesOf('', '')).toEqual(['Escribe la dirección.', 'Elige una contraseña.']);
    });

    it('names a badly written address', () => {
        expect(messagesOf('ana', 'secreta')).toEqual(['Esa dirección no parece válida.']);
    });

    it('accepts a complete new user', () => {
        expect(messagesOf(' Ana@Ejemplo.com ', 'secreta')).toEqual([]);
    });
});
