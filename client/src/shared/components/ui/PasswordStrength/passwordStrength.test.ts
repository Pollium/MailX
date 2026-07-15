import { describe, it, expect } from 'vitest';
import { getPasswordScore } from '@/shared/components/ui/PasswordStrength';

describe('getPasswordScore', () => {
    it('devuelve 0 para una contraseña vacía', () => {
        expect(getPasswordScore('')).toBe(0);
    });

    it('penaliza a 1 una secuencia trivial ascendente aunque sea larga', () => {
        expect(getPasswordScore('abcdefgh')).toBe(1);
    });

    it('penaliza a 1 una contraseña de un único carácter repetido', () => {
        expect(getPasswordScore('aaaaaaaaaaaa')).toBe(1);
    });

    it('penaliza a 1 una secuencia numérica descendente (321)', () => {
        expect(getPasswordScore('321')).toBe(1);
    });

    it('da una puntuación media a una contraseña corta pero variada', () => {
        expect(getPasswordScore('Abc1xyz')).toBe(2);
    });

    it('puntúa 4 (máximo) una contraseña larga con variedad completa', () => {
        const score = getPasswordScore('Abcd1234!xyzWQ#5z');
        expect(score).toBe(4);
    });

    it('nunca excede 4 ni baja de 0', () => {
        const samples = ['', 'a', 'Password1!', 'A1!aaaaaaaaaaaaaaaaaa', '12345678'];
        for (const s of samples) {
            const score = getPasswordScore(s);
            expect(score).toBeGreaterThanOrEqual(0);
            expect(score).toBeLessThanOrEqual(4);
        }
    });
});
