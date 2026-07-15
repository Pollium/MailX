import { alova } from '@/app/alova';
import type { RequestBody } from 'alova';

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
