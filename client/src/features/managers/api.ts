import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import type { CreateManagerInput, Manager } from '@/shared';

import { api } from '@/lib/api';

const managersKey = (domain: string) => ['domains', domain, 'managers'] as const;

export function useManagers(domain: string) {
    return useQuery({
        queryKey: managersKey(domain),
        queryFn: () =>
            api.get<Manager[]>(`/domains/${encodeURIComponent(domain)}/managers`),
        enabled: Boolean(domain),
    });
}

export function useAddManager(domain: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input: CreateManagerInput) =>
            api.post<void>(`/domains/${encodeURIComponent(domain)}/managers`, input),
        onSuccess: () => qc.invalidateQueries({ queryKey: managersKey(domain) }),
    });
}

export function useRemoveManager(domain: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (email: string) =>
            api.del<void>(
                `/domains/${encodeURIComponent(domain)}/managers/${encodeURIComponent(email)}`,
            ),
        onSuccess: () => qc.invalidateQueries({ queryKey: managersKey(domain) }),
    });
}
