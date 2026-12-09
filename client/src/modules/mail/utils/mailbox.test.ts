import { searchOf, viewOf } from '@/modules/mail/utils/mailbox';
import { describe, expect, it } from 'vitest';

describe('mailbox view', () => {
    it('defaults to the first page of the inbox', () => {
        expect(viewOf(new URLSearchParams())).toEqual({ folder: 'INBOX', tag: null, search: '', page: 0, open: null });
        expect(searchOf({})).toBe('');
    });

    it('round-trips every part of the view', () => {
        const view = { folder: 'Proyectos/Mailu', tag: '$label1', search: 'factura', page: 2, open: 1043 };
        expect(viewOf(new URLSearchParams(searchOf(view)))).toEqual(view);
    });

    it('ignores pages and threads that are not whole numbers', () => {
        expect(viewOf(new URLSearchParams('page=-1&open=abc'))).toMatchObject({ page: 0, open: null });
    });
});
