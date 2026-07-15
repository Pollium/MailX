import { createCrudApi } from '@/shared/services/crud';
import type {
    Fetch,
    CreateFetchInput,
    UpdateFetchInput,
} from '@/modules/fetch/contracts/fetch';

export const fetchApi = createCrudApi<Fetch, CreateFetchInput, UpdateFetchInput, number>('/fetch');
