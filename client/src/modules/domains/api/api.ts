import { alova } from '@/app/alova';
import { env } from '@/shared/config/env';
import { createCrudApi } from '@/shared/services/crud';
import type {
    Domain,
    CreateDomainInput,
    UpdateDomainInput,
    DnsCheckResult,
    DnsSummaryItem,
} from '@/modules/domains/contracts/domain';

const base = createCrudApi<Domain, CreateDomainInput, UpdateDomainInput>('/domains');

export const domainApi = {
    list: base.list,
    one: base.one,
    create: base.create,
    update: base.update,
    remove: base.remove,
    // Regenera el par de claves DKIM/DMARC del dominio.
    regenerateDkim: (name: string) =>
        alova.Post<void>(`/domains/${encodeURIComponent(name)}/dkim`),
    // Verificación en vivo de los registros DNS del dominio. Sin caché: el botón
    // «Verificar» la vuelve a lanzar y debe consultar el DNS, no la respuesta previa.
    dnsCheck: (name: string) =>
        alova.Get<DnsCheckResult>(`/domains/${encodeURIComponent(name)}/dns-check`, {
            cacheFor: null,
        }),
    // Resumen del estado DNS de todos los dominios (para la lista).
    dnsSummary: () => alova.Get<DnsSummaryItem[]>('/domains/dns-summary'),
};

// URL de descarga del zonefile. No es una llamada alova: se usa como href de un
// enlace de descarga, por lo que se construye sobre la base de la API.
export function zonefileUrl(name: string): string {
    return `${env.apiUrl}/domains/${encodeURIComponent(name)}/zonefile`;
}
