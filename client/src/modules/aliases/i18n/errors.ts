import { AliasErrors } from '@/modules/aliases/contracts/alias';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const aliasCopy = copyFor(AliasErrors, {
    NotFound: 'Ese alias ya no existe.',
    Exists: 'Ya hay un alias o un usuario con esa dirección.'
}).with(domainCopy);
