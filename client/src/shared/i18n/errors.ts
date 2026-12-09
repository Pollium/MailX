import { AppCopy } from '@pollium/readable-react/errors/copy';

const SESSION_ENDED = 'Tu sesión terminó. Vuelve a entrar.';

export const appCopy: AppCopy = {
    offline: 'No hay conexión con el servidor.',
    unknown: 'Algo salió mal. Inténtalo de nuevo.',
    codes: {
        'Auth::Unauthorized': SESSION_ENDED,
        'Auth::InvalidToken': SESSION_ENDED,
        'RateLimit::TooManyRequests': 'Demasiados intentos. Espera un momento.',
        'Request::InvalidId': 'Ese identificador no es válido.',
        'Request::InvalidPagination': 'Esa página no existe.',
        'Request::FileMissing': 'Falta el archivo.',
        'Request::FileTooLarge': 'El archivo es demasiado grande.',
        'Request::ValidationFailed': 'Revisa los campos marcados.',
        'Request::NotFound': 'Eso ya no existe.',
        'Server::Internal': 'El servidor falló. Inténtalo de nuevo.',
        'Access::Denied': 'No tienes permiso para hacer eso.',
        'Access::CrossSite': 'El navegador bloqueó la petición. Recarga la página.'
    },
    fields: {
        required: 'Obligatorio',
        tooShort: (min) => `Al menos ${min} caracteres`,
        tooLong: (max) => `Como mucho ${max} caracteres`,
        email: 'No es un email válido',
        format: 'El formato no es válido',
        tooSmall: (min) => `Como mínimo ${min}`,
        wholeNumber: 'Tiene que ser un número entero',
        invalid: 'El valor no es válido'
    }
};
