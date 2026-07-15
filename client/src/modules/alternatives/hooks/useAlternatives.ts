import { useRequest } from 'alova/client';
import { invalidateCache } from 'alova';
import { alternativeApi } from '@/modules/alternatives/api/api';

// Alternativos: solo list + create + remove (el backend no expone update).
export const useAlternatives = () => {
    const list = useRequest(alternativeApi.list, { initialData: [] });
    const invalidate = () => invalidateCache(alternativeApi.list());

    const create = useRequest(alternativeApi.create, { immediate: false });
    const remove = useRequest(alternativeApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, remove };
};
