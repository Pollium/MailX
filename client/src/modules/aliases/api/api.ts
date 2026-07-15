import { createCrudApi } from '@/shared/services/crud';
import type { Alias, CreateAliasInput, UpdateAliasInput } from '@/modules/aliases/contracts/alias';

export const aliasApi = createCrudApi<Alias, CreateAliasInput, UpdateAliasInput>('/aliases');
