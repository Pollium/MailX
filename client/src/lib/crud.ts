import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { api } from '@/lib/api';

export function createCrudHooks<
    T,
    CreateInput,
    UpdateInput,
    Id extends string | number = string,
>(endpoint: string, key: readonly string[]) {
    const path = (id: Id) => `${endpoint}/${encodeURIComponent(String(id))}`;

    function useList() {
        return useQuery({
            queryKey: key,
            queryFn: () => api.get<T[]>(endpoint),
        });
    }

    function useOne(id: Id) {
        return useQuery({
            queryKey: [...key, id],
            queryFn: () => api.get<T>(path(id)),
            enabled: Boolean(id),
        });
    }

    function useCreate() {
        const qc = useQueryClient();
        return useMutation({
            mutationFn: (input: CreateInput) => api.post<T>(endpoint, input),
            onSuccess: () => qc.invalidateQueries({ queryKey: key }),
        });
    }

    function useUpdate() {
        const qc = useQueryClient();
        return useMutation({
            mutationFn: ({ id, input }: { id: Id; input: UpdateInput }) =>
                api.patch<T>(path(id), input),
            onSuccess: () => qc.invalidateQueries({ queryKey: key }),
        });
    }

    function useDelete() {
        const qc = useQueryClient();
        return useMutation({
            mutationFn: (id: Id) => api.del<void>(path(id)),
            onSuccess: () => qc.invalidateQueries({ queryKey: key }),
        });
    }

    return { useList, useOne, useCreate, useUpdate, useDelete };
}
