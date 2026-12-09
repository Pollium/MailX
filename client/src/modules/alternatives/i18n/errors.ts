import { AlternativeErrors } from '@/modules/alternatives/contracts/alternative';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const alternativeCopy = copyFor(AlternativeErrors, {
    NotFound: 'Ese dominio alternativo ya no existe.',
    Exists: 'Ese dominio alternativo ya existe.'
}).with(domainCopy);
