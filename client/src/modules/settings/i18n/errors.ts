import { MIN_PASSWORD_LENGTH, PasswordErrors } from '@/modules/settings/contracts/settings';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const passwordCopy = copyFor(PasswordErrors, {
    WrongCurrent: 'La contraseña actual no es correcta.',
    TooShort: `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.`
});
