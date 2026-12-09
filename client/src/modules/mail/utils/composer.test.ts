import { MessageFull } from '@/modules/mail/contracts/mail';
import { draftOf, parseMailto } from '@/modules/mail/utils/composer';
import { describe, expect, it } from 'vitest';

const message: MessageFull = {
    uid: 1,
    messageId: '<m@x>',
    subject: 'Hola',
    from: [{ name: null, address: 'ana@x.com' }],
    to: [{ name: null, address: 'yo@x.com' }, { name: null, address: 'bob@x.com' }],
    cc: [{ name: null, address: 'carol@x.com' }],
    replyTo: [],
    date: null,
    seen: true,
    flagged: false,
    keywords: [],
    html: '<style>p{}</style><p>Texto <b>HTML</b></p>',
    text: null,
    attachments: []
};

describe('parseMailto', () => {
    it('reads recipients, cc, subject and body', () => {
        expect(parseMailto('mailto:a@x.com,b@y.com?CC=c@z.com&subject=Hola%20mundo&body=L1%0AL2')).toEqual({
            to: ['a@x.com', 'b@y.com'],
            cc: ['c@z.com'],
            subject: 'Hola mundo',
            text: 'L1\nL2'
        });
    });

    it('keeps a literal plus and merges the to parameter without duplicates', () => {
        expect(parseMailto('mailto:a%2Bb@x.com?to=a%2Bb@x.com,c@x.com&subject=C++')).toEqual({ to: ['a+b@x.com', 'c@x.com'], cc: [], subject: 'C++', text: '' });
    });

    it('accepts an empty mailto', () => {
        expect(parseMailto('mailto:')).toEqual({ to: [], cc: [], subject: '', text: '' });
    });
});

describe('draftOf', () => {
    it('fills a new message from a draft', () => {
        expect(draftOf({ mode: 'new', draft: { to: ['a@x.com'], subject: 'Hola' } })).toEqual({ to: ['a@x.com'], cc: [], bcc: [], subject: 'Hola', text: '', inReplyTo: null });
    });

    it('replies to all without the sender or oneself', () => {
        const draft = draftOf({ mode: 'replyAll', message }, 'YO@x.com');
        expect(draft.to).toEqual(['ana@x.com']);
        expect(draft.cc).toEqual(['bob@x.com', 'carol@x.com']);
        expect(draft.inReplyTo).toBe('<m@x>');
    });

    it('quotes the html body when there is no plain text', () => {
        const draft = draftOf({ mode: 'reply', message });
        expect(draft.text).toContain('> Texto HTML');
        expect(draft.text).not.toContain('p{}');
    });

    it('keeps what was already typed above the quote', () => {
        expect(draftOf({ mode: 'reply', message, text: 'Gracias' }).text).toMatch(/^Gracias\n\n.+escribió:/);
    });

    it('starts a new thread when forwarding', () => {
        expect(draftOf({ mode: 'forward', message }).inReplyTo).toBeNull();
    });
});
