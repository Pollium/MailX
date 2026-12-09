import { OpenAccount, SignInInput } from '@/modules/auth/contracts/auth';
import { Validation, ValidationError } from '@pollium/readable-react/forms/messages';
import typia from 'typia';

const LAST_EMAIL_KEY = 'mailu.lastEmail';

export const EMPTY_SIGN_IN: SignInInput = { email: '', password: '' };

const validateInput = typia.createValidate<SignInInput>();

export const normalized = ({ email, password }: SignInInput): SignInInput => ({ email: email.trim().toLowerCase(), password });

const described = (error: ValidationError): ValidationError => {
    if(error.path === '$input.email') return { ...error, description: error.value === '' ? 'Escribe tu email.' : 'Ese email no parece válido.' };
    if(error.path === '$input.password') return { ...error, description: 'Escribe tu contraseña.' };
    return error;
};

const refusal = (email: string, description: string): Validation => ({ success: false, errors: [{ path: '$input.email', expected: 'closed account', value: email, description }] });

export const validateSignIn = (input: SignInInput): Validation => {
    const result = validateInput(normalized(input));
    return result.success ? { success: true } : { success: false, errors: result.errors.map(described) };
};

export const validateNewAccount = (accounts: OpenAccount[]) => (input: SignInInput): Validation => {
    const { email } = normalized(input);
    const result = validateSignIn(input);
    const isOpen = accounts.some((account) => !account.expired && account.email.toLowerCase() === email);
    return result.success && isOpen ? refusal(email, 'Esa cuenta ya está abierta. Cámbiate a ella desde el menú.') : result;
};

export const readLastEmail = (): string => {
    try{
        return localStorage.getItem(LAST_EMAIL_KEY) ?? '';
    }catch{
        return '';
    }
};

export const rememberEmail = (email: string) => {
    try{
        localStorage.setItem(LAST_EMAIL_KEY, email);
    }catch{
        return;
    }
};
