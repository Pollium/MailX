import { RelayErrors } from '@/modules/relays/contracts/relay';
import { copyFor } from '@pollium/readable-react/errors/copy';

export const relayCopy = copyFor(RelayErrors, {
    NotFound: 'Ese relay ya no existe.',
    Exists: 'Ya hay un relay para ese dominio.'
});
