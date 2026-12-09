import { recipientsOf, sendersOf } from '@/modules/mail/utils/address';
import { describe, expect, it } from 'vitest';

const ana = { name: 'Ana Fuentes', address: 'ana@ejemplo.com' };
const bruno = { name: null, address: 'bruno@ejemplo.com' };

describe('recipientsOf', () => {
    it('names you as mí and the rest by name or address', () => {
        expect(recipientsOf({ to: [{ name: 'Yo', address: 'ME@ejemplo.com' }, ana], cc: [bruno] }, 'me@ejemplo.com')).toBe('mí, Ana Fuentes, bruno@ejemplo.com');
    });

    it('shows a dash with nobody', () => {
        expect(recipientsOf({ to: [], cc: [] }, 'me@ejemplo.com')).toBe('—');
    });
});

describe('sendersOf', () => {
    it('lists each sender once, in order', () => {
        expect(sendersOf([{ from: [ana] }, { from: [bruno] }, { from: [{ ...ana, address: 'ANA@ejemplo.com' }] }]).map((address) => address.address)).toEqual(['ANA@ejemplo.com', 'bruno@ejemplo.com']);
    });
});
