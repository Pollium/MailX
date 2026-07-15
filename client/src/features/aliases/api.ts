import type { Alias, CreateAliasInput, UpdateAliasInput } from '@/shared';

import { createCrudHooks } from '@/lib/crud';

const ALIASES_KEY = ['aliases'] as const;

const crud = createCrudHooks<Alias, CreateAliasInput, UpdateAliasInput>(
    '/aliases',
    ALIASES_KEY,
);

export const useAliases = crud.useList;
export const useCreateAlias = crud.useCreate;
export const useUpdateAlias = crud.useUpdate;
export const useDeleteAlias = crud.useDelete;
