import { alova } from '@/app/alova';
import { invalidateCache } from 'alova';
import type { Method, RequestBody } from 'alova';

// Tras una mutación: invalidateCache solo borra la caché, la lista montada sigue
// mostrando los datos viejos. Se vuelve a pedir; si falla, el error queda en el
// estado `error` del propio hook.
export const refreshList = async (
    method: Method,
    list: { send: () => Promise<unknown> },
) => {
    await invalidateCache(method);
    await list.send().catch(() => undefined);
};

// Fábrica de Methods CRUD tipados (reemplaza al createCrudHooks basado en react-query).
// Cada módulo compone estos Methods en sus hooks con useRequest/useWatcher (estilo pollium).
export const createCrudApi = <
    T,
    CreateInput = Partial<T>,
    UpdateInput = Partial<T>,
    Id extends string | number = string,
>(endpoint: string) => {
    const path = (id: Id) => `${endpoint}/${encodeURIComponent(String(id))}`;

    return {
        list: () => alova.Get<T[]>(endpoint),
        one: (id: Id) => alova.Get<T>(path(id)),
        create: (input: CreateInput) => alova.Post<T>(endpoint, input as unknown as RequestBody),
        update: (id: Id, input: UpdateInput) => alova.Patch<T>(path(id), input as unknown as RequestBody),
        remove: (id: Id) => alova.Delete<void>(path(id)),
    };
};
