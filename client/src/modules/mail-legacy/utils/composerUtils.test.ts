import { describe, it, expect } from 'vitest';
import { buildInitial, parseMailto } from '@/modules/mail-legacy/utils/composerUtils';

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

describe('buildInitial (respuestas)', () => {
    const message = {
        uid: 1,
        messageId: '<m@x>',
        subject: 'Hola',
        from: [{ name: null, address: 'ana@x.com' }],
        to: [
            { name: null, address: 'yo@x.com' },
            { name: null, address: 'bob@x.com' },
        ],
        cc: [{ name: null, address: 'carol@x.com' }],
        replyTo: [],
        date: null,
        seen: true,
        flagged: false,
        keywords: [],
        html: '<style>p{}</style><p>Texto <b>HTML</b></p>',
        text: null,
        attachments: [],
    };

    it('responder a todos copia To + Cc sin el remitente ni uno mismo', () => {
        const init = buildInitial({ mode: 'replyAll', message }, 'YO@x.com');
        expect(init.to).toEqual(['ana@x.com']);
        expect(init.cc).toEqual(['bob@x.com', 'carol@x.com']);
        expect(init.inReplyTo).toBe('<m@x>');
    });

    it('cita el cuerpo HTML cuando no hay texto plano', () => {
        const init = buildInitial({ mode: 'reply', message });
        expect(init.text).toContain('> Texto HTML');
        expect(init.text).not.toContain('p{}');
    });

    it('un reenvío no lleva In-Reply-To', () => {
        expect(buildInitial({ mode: 'forward', message }).inReplyTo).toBeNull();
    });
});
