import { createCrudApi } from '@/shared/services/crud';
import type {
    Alternative,
    CreateAlternativeInput,
    UpdateAlternativeInput,
} from '@/modules/alternatives/contracts/alternative';

// El identificador del recurso es el FQDN alternativo (`name`).
export const alternativeApi = createCrudApi<Alternative, CreateAlternativeInput, UpdateAlternativeInput>(
    '/alternatives',
);
