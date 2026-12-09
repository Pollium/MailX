import { ManagerErrors } from '@/modules/managers/contracts/manager';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const managerCopy = copyFor(ManagerErrors, {
    Exists: 'Ya gestiona este dominio.',
    NotFound: 'Ya no gestiona este dominio.'
});
