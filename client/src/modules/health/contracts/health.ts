import { get } from '@pollium/readable-contracts/routing';

export interface ServiceStatus{
    name: string;
    status: 'up' | 'down';
    detail?: string;
}

export interface Services{
    services: ServiceStatus[];
}

export interface RspamdStats{
    scanned: number | null;
    learned: number | null;
    actions: Record<string, number>;
    uptime?: number;
    version?: string;
}

export interface Rspamd{
    available: boolean;
    stats?: RspamdStats;
}

export const healthRoutes = {
    services: get<Services>('/health/services'),
    rspamd: get<Rspamd>('/health/rspamd')
};
