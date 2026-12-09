import { UserErrors } from '@/modules/users/contracts/user';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const userCopy = copyFor(UserErrors, {
    NotFound: 'Ese usuario ya no existe.',
    Exists: 'Ya hay un usuario con ese email.'
}).with(domainCopy);
