import { alova } from '@/app/alova';
import type { Services, Rspamd } from '@/modules/health/contracts/health';

// Estado en vivo: sin caché (se refresca por intervalo en el hook).
export const healthApi = {
    services: () => alova.Get<Services>('/health/services', { cacheFor: 0 }),
    rspamd: () => alova.Get<Rspamd>('/health/rspamd', { cacheFor: 0 }),
};
