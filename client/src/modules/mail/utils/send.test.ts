import { SendInput } from '@/modules/mail/contracts/mail';
import { validateSend } from '@/modules/mail/utils/send';
import { describe, expect, it } from 'vitest';

const message = (extra: Partial<SendInput> = {}): SendInput => ({ to: ['ana@ejemplo.com'], cc: [], bcc: [], subject: '', text: '', attachments: [], inReplyTo: null, ...extra });

const errorsOf = (input: SendInput) => {
    const result = validateSend(input);
    return result.success ? [] : result.errors.map((error) => [error.path, error.description]);
};

describe('validateSend', () => {
    it('accepts a message with one recipient', () => {
        expect(validateSend(message()).success).toBe(true);
    });

    it('asks for a recipient', () => {
        expect(errorsOf(message({ to: [] }))).toEqual([['$input.to', 'Añade al menos un destinatario.']]);
    });

    it('names the address that is not an email', () => {
        expect(errorsOf(message({ cc: ['ana'] }))).toEqual([['$input.cc[0]', '«ana» no es un email válido.']]);
    });
});
