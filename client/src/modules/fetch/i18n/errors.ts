import { FetchErrors } from '@/modules/fetch/contracts/fetch';
import { userCopy } from '@/modules/users/i18n/errors';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const fetchCopy = copyFor(FetchErrors, {
    NotFound: 'Esa cuenta externa ya no existe.'
}).with(userCopy);
