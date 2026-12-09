import { SendInput } from '@/modules/mail/contracts/mail';
import { Validation, ValidationError } from '@pollium/readable-react/forms/messages';
import typia from 'typia';

const validateInput = typia.createValidate<SendInput>();

const RECIPIENT = /^\$input\.(to|cc|bcc)\[\d+\]$/;

const NO_RECIPIENT: ValidationError = { path: '$input.to', expected: 'recipient', value: [], description: 'Añade al menos un destinatario.' };

const described = (error: ValidationError): ValidationError =>
    RECIPIENT.test(error.path) ? { ...error, description: `«${String(error.value)}» no es un email válido.` } : error;

export const validateSend = (input: SendInput): Validation => {
    const result = validateInput(input);
    const errors = [
        ...input.to.length === 0 ? [NO_RECIPIENT] : [],
        ...result.success ? [] : result.errors.filter((error) => error.path !== '$input.to').map(described)
    ];
    return errors.length === 0 ? { success: true } : { success: false, errors };
};

export const sizeOf = (contentBase64: string): number => Math.floor(contentBase64.length * 3 / 4);
