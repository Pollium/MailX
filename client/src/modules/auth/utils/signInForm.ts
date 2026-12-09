import { OpenAccount, SignInInput } from '@/modules/auth/contracts/auth';
import { Validation } from '@pollium/readable-react/forms/messages';
import typia from 'typia';

export const EMPTY_SIGN_IN: SignInInput = { email: '', password: '' };

export const validateSignIn = typia.createValidate<SignInInput>();

export const normalized = ({ email, password }: SignInInput): SignInInput => ({ email: email.trim().toLowerCase(), password });

export const validateNewAccount = (accounts: OpenAccount[]) => (input: SignInInput): Validation => {
    const { email } = normalized(input);
    const result = validateSignIn({ ...input, email });
    const isOpen = accounts.some((account) => !account.expired && account.email.toLowerCase() === email);
    if(!result.success || !isOpen) return result;
    return { success: false, errors: [{ path: '$input.email', expected: 'closed account', value: email, description: 'Esa cuenta ya está abierta. Cámbiate a ella desde el menú.' }] };
};
