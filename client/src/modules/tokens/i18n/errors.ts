import { TokenErrors } from '@/modules/tokens/contracts/token';
import { userCopy } from '@/modules/users/i18n/errors';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const tokenCopy = copyFor(TokenErrors, {
    NotFound: 'Ese token ya no existe.'
}).with(userCopy);
