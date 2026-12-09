import { inputOf, validateNewDomain } from '@/modules/domains/utils/domainInput';
import { describe, expect, it } from 'vitest';

const messagesOf = (name: string) => {
    const result = validateNewDomain({ ...inputOf(null), name });
    return result.success ? [] : result.errors.map((error) => error.description);
};

describe('validateNewDomain', () => {
    it('asks for the domain', () => {
        expect(messagesOf('')).toEqual(['Escribe el dominio.']);
    });

    it('explains how to write it', () => {
        expect(messagesOf('ana@ejemplo.com')).toEqual(['Escríbelo como ejemplo.com, sin @ ni http.']);
        expect(messagesOf('https://ejemplo.com')).toEqual(['Escríbelo como ejemplo.com, sin @ ni http.']);
    });

    it('accepts a domain with spaces and capitals', () => {
        expect(messagesOf(' Ejemplo.COM ')).toEqual([]);
    });
});
