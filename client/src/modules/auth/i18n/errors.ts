import { AccountErrors, AuthErrors } from '@/modules/auth/contracts/auth';
import { copyFor } from '@pollium/readable-react/errors/copy';

const accountCopy = copyFor(AccountErrors, {
    TooMany: 'Ya tienes el máximo de cuentas abiertas. Cierra una para añadir otra.',
    NotOpen: 'Esa cuenta ya no está abierta en este navegador.',
    InvalidHeader: 'No se pudo identificar la cuenta. Recarga la página.'
});

export const signInCopy = copyFor(AuthErrors, {
    WrongCredentials: 'Email o contraseña incorrectos.'
}).with(accountCopy);
