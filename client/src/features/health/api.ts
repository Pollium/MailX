import { useQuery } from '@tanstack/react-query';
import type { Rspamd, Services } from '@/shared';

import { api } from '@/lib/api';

const HEALTH_KEY = ['health'] as const;

const LIVE_OPTS = {
    refetchInterval: 30_000,
    retry: false,
} as const;

export function useHealthServices() {
    return useQuery({
        queryKey: [...HEALTH_KEY, 'services'],
        queryFn: () => api.get<Services>('/health/services'),
        ...LIVE_OPTS,
    });
}

export function useHealthRspamd() {
    return useQuery({
        queryKey: [...HEALTH_KEY, 'rspamd'],
        queryFn: () => api.get<Rspamd>('/health/rspamd'),
        ...LIVE_OPTS,
    });
}
