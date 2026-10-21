import { useRequest } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { alternativeApi } from '@/modules/alternatives/api/api';

// Alternativos: solo list + create + remove (el backend no expone update).
export const useAlternatives = () => {
    const list = useRequest(alternativeApi.list, { initialData: [] });
    const invalidate = () => refreshList(alternativeApi.list(), list);

    const create = useRequest(alternativeApi.create, { immediate: false });
    const remove = useRequest(alternativeApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, remove };
};
