import { DomainErrors } from '@/modules/domains/contracts/domain';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const domainCopy = copyFor(DomainErrors, {
    NotFound: 'Ese dominio ya no existe.',
    Exists: 'Ya hay un dominio con ese nombre.'
});
