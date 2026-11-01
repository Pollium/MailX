import { useRequest } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { fetchApi } from '@/modules/fetch/api/api';
import type { UpdateFetchInput } from '@/modules/fetch/contracts/fetch';

export const useFetches = () => {
    const list = useRequest(fetchApi.list, { initialData: [] });
    const invalidate = () => refreshList(fetchApi.list(), list);

    const create = useRequest(fetchApi.create, { immediate: false });
    const update = useRequest(
        (id: number, input: UpdateFetchInput) => fetchApi.update(id, input),
        { immediate: false },
    );
    const remove = useRequest(fetchApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    update.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};
