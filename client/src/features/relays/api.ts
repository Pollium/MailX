import type { CreateRelayInput, Relay, UpdateRelayInput } from '@/shared';

import { createCrudHooks } from '@/lib/crud';

const hooks = createCrudHooks<Relay, CreateRelayInput, UpdateRelayInput>(
    '/relays',
    ['relays'],
);

export const useRelays = hooks.useList;
export const useCreateRelay = hooks.useCreate;
export const useUpdateRelay = hooks.useUpdate;
export const useDeleteRelay = hooks.useDelete;
