import { describe, it, expect } from 'vitest';
import { buildInitial, parseMailto } from '@/modules/mail/utils/composerUtils';

describe('parseMailto', () => {
    it('extrae destinatarios, cc, asunto y cuerpo', () => {
        expect(
            parseMailto('mailto:a@x.com,b@y.com?CC=c@z.com&subject=Hola%20mundo&body=L1%0AL2'),
        ).toEqual({
            to: ['a@x.com', 'b@y.com'],
            cc: ['c@z.com'],
            subject: 'Hola mundo',
            text: 'L1\nL2',
        });
    });

    it('conserva «+» literal y une el parámetro to sin duplicados', () => {
        expect(parseMailto('mailto:a%2Bb@x.com?to=a%2Bb@x.com,c@x.com&subject=C++')).toEqual({
            to: ['a+b@x.com', 'c@x.com'],
            cc: [],
            subject: 'C++',
            text: '',
        });
    });

    it('tolera mailto sin destinatario ni query', () => {
        expect(parseMailto('mailto:')).toEqual({ to: [], cc: [], subject: '', text: '' });
    });
});

describe('buildInitial', () => {
    it('precarga un mensaje nuevo desde un borrador', () => {
        expect(buildInitial({ mode: 'new', draft: { to: ['a@x.com'], subject: 'Hola' } })).toEqual({
            to: ['a@x.com'],
            cc: [],
            subject: 'Hola',
            text: '',
            inReplyTo: null,
        });
    });
});
