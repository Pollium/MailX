import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import type {
    CreateDomainInput,
    DnsCheckResult,
    DnsSummaryItem,
    Domain,
    UpdateDomainInput,
} from '@/shared';

import { api } from '@/lib/api';
import { createCrudHooks } from '@/lib/crud';

const DOMAINS_KEY = ['domains'] as const;

const crud = createCrudHooks<Domain, CreateDomainInput, UpdateDomainInput>(
    '/domains',
    DOMAINS_KEY,
);

export const useDomains = crud.useList;
export const useDomain = crud.useOne;
export const useCreateDomain = crud.useCreate;
export const useUpdateDomain = crud.useUpdate;
export const useDeleteDomain = crud.useDelete;

export function useRegenerateDkim() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (name: string) =>
            api.post<void>(`/domains/${encodeURIComponent(name)}/dkim`),
        onSuccess: (_data, name) => {
            void qc.invalidateQueries({ queryKey: [...DOMAINS_KEY, name] });
        },
    });
}

export function zonefileUrl(name: string): string {
    return `/api/domains/${encodeURIComponent(name)}/zonefile`;
}

export function useDomainDnsCheck(name: string) {
    return useQuery({
        queryKey: [...DOMAINS_KEY, name, 'dns-check'],
        queryFn: () =>
            api.get<DnsCheckResult>(
                `/domains/${encodeURIComponent(name)}/dns-check`,
            ),
        enabled: Boolean(name),
        staleTime: 5 * 60 * 1000,
    });
}

export function useDomainsDnsSummary() {
    return useQuery({
        queryKey: [...DOMAINS_KEY, 'dns-summary'],
        queryFn: () => api.get<DnsSummaryItem[]>('/domains/dns-summary'),
        staleTime: 5 * 60 * 1000,
    });
}
