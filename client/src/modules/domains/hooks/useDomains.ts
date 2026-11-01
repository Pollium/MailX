import { useRequest, useWatcher } from 'alova/client';
import { invalidateCache } from 'alova';
import { refreshList } from '@/shared/services/crud';
import { domainApi } from '@/modules/domains/api/api';
import type { UpdateDomainInput } from '@/modules/domains/contracts/domain';

// Lista + mutaciones del recurso dominios (mismo patrón que useTokens).
export const useDomains = () => {
    const list = useRequest(domainApi.list, { initialData: [] });
    const invalidate = () => refreshList(domainApi.list(), list);

    const create = useRequest(domainApi.create, { immediate: false });
    const update = useRequest(
        (id: string, input: UpdateDomainInput) => domainApi.update(id, input),
        { immediate: false },
    );
    const remove = useRequest(domainApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    // El detalle (/domains/:name) también queda cacheado: sin esto, abrirlo justo
    // después de editar desde la lista mostraría los valores anteriores.
    update.onSuccess((event) => {
        void invalidateCache(domainApi.one(event.args[0]));
        void invalidate();
    });
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};

// Resumen del estado DNS de todos los dominios (columna DNS de la lista).
export const useDomainsDnsSummary = () =>
    useRequest(domainApi.dnsSummary, { initialData: [] });

// Detalle de un dominio. Se re-consulta cuando cambia el nombre.
export const useDomain = (name: string) =>
    useWatcher(() => domainApi.one(name), [name], {
        immediate: Boolean(name),
    });

// Verificación DNS en vivo. `send()` re-valida bajo demanda.
export const useDomainDnsCheck = (name: string) =>
    useWatcher(() => domainApi.dnsCheck(name), [name], {
        immediate: Boolean(name),
    });

// Regenera DKIM/DMARC e invalida la caché del detalle del dominio afectado.
export const useRegenerateDkim = () => {
    const mutation = useRequest(
        (name: string) => domainApi.regenerateDkim(name),
        { immediate: false },
    );

    mutation.onSuccess((event) => {
        const [name] = event.args;
        invalidateCache(domainApi.one(name));
    });

    return mutation;
};
