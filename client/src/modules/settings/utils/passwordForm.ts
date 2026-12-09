import { PasswordInput } from '@/modules/settings/contracts/settings';
import { Validation } from '@pollium/readable-react/forms/messages';
import typia from 'typia';

export interface PasswordForm extends PasswordInput{
    confirmPassword: string;
}

const validateInput = typia.createValidate<PasswordInput>();

export const validatePasswordForm = (form: PasswordForm): Validation => {
    const input = validateInput(form);
    const errors = [
        ...input.success ? [] : input.errors,
        ...form.confirmPassword === form.newPassword ? [] : [{ path: '$input.confirmPassword', expected: 'newPassword', value: form.confirmPassword, description: 'No coincide con la nueva contraseña.' }]
    ];

    return errors.length === 0 ? { success: true } : { success: false, errors };
};
