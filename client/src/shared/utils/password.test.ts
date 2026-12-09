import { describe, it, expect } from 'vitest';
import { passwordScore } from '@/shared/utils/password';

describe('passwordScore', () => {
    it('devuelve 0 para una contraseña vacía', () => {
        expect(passwordScore('')).toBe(0);
    });

    it('penaliza a 1 una secuencia trivial ascendente aunque sea larga', () => {
        expect(passwordScore('abcdefgh')).toBe(1);
    });

    it('penaliza a 1 una contraseña de un único carácter repetido', () => {
        expect(passwordScore('aaaaaaaaaaaa')).toBe(1);
    });

    it('penaliza a 1 una secuencia numérica descendente (321)', () => {
        expect(passwordScore('321')).toBe(1);
    });

    it('da una puntuación media a una contraseña corta pero variada', () => {
        expect(passwordScore('Abc1xyz')).toBe(2);
    });

    it('puntúa 4 (máximo) una contraseña larga con variedad completa', () => {
        const score = passwordScore('Abcd1234!xyzWQ#5z');
        expect(score).toBe(4);
    });

    it('nunca excede 4 ni baja de 0', () => {
        const samples = ['', 'a', 'Password1!', 'A1!aaaaaaaaaaaaaaaaaa', '12345678'];
        for (const s of samples) {
            const score = passwordScore(s);
            expect(score).toBeGreaterThanOrEqual(0);
            expect(score).toBeLessThanOrEqual(4);
        }
    });
});
