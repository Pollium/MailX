import type { CreateFetchInput, Fetch, UpdateFetchInput } from '@/shared';

import { createCrudHooks } from '@/lib/crud';

const hooks = createCrudHooks<Fetch, CreateFetchInput, UpdateFetchInput, number>(
    '/fetch',
    ['fetch'],
);

export const useFetches = hooks.useList;
export const useCreateFetch = hooks.useCreate;
export const useUpdateFetch = hooks.useUpdate;
export const useDeleteFetch = hooks.useDelete;
