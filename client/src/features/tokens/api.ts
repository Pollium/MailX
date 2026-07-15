import { useMutation, useQueryClient } from '@tanstack/react-query';
import type {
    CreateTokenInput,
    CreatedToken,
    Token,
    UpdateTokenInput,
} from '@/shared';

import { api } from '@/lib/api';
import { createCrudHooks } from '@/lib/crud';

const TOKENS_KEY = ['tokens'] as const;

const hooks = createCrudHooks<Token, CreateTokenInput, UpdateTokenInput>(
    '/tokens',
    TOKENS_KEY,
);

export const useTokens = hooks.useList;
export const useUpdateToken = hooks.useUpdate;
export const useDeleteToken = hooks.useDelete;

export function useCreateToken() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input: CreateTokenInput) =>
            api.post<CreatedToken>('/tokens', input),
        onSuccess: () => qc.invalidateQueries({ queryKey: TOKENS_KEY }),
    });
}
