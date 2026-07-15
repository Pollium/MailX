import { alova } from '@/app/alova';
import { createCrudApi } from '@/shared/services/crud';
import type {
    Token,
    CreateTokenInput,
    UpdateTokenInput,
    CreatedToken,
} from '@/modules/tokens/contracts/token';

const base = createCrudApi<Token, CreateTokenInput, UpdateTokenInput>('/tokens');

export const tokenApi = {
    list: base.list,
    update: base.update,
    remove: base.remove,
    // Al crear, el backend devuelve el valor del token una única vez.
    create: (input: CreateTokenInput) => alova.Post<CreatedToken>('/tokens', input),
};
