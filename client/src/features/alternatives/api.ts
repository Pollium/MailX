import type { Alternative, CreateAlternativeInput } from '@/shared';

import { createCrudHooks } from '@/lib/crud';

const hooks = createCrudHooks<Alternative, CreateAlternativeInput, never>(
    '/alternatives',
    ['alternatives'],
);

export const useAlternatives = hooks.useList;
export const useCreateAlternative = hooks.useCreate;
export const useDeleteAlternative = hooks.useDelete;
