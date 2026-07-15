import { createCrudApi } from '@/shared/services/crud';
import type {
    Relay,
    CreateRelayInput,
    UpdateRelayInput,
} from '@/modules/relays/contracts/relay';

export const relayApi = createCrudApi<Relay, CreateRelayInput, UpdateRelayInput>('/relays');
