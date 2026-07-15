import { useRequest } from 'alova/client';
import { invalidateCache } from 'alova';
import { alternativeApi } from '@/modules/alternatives/api/api';
import type { UpdateAlternativeInput } from '@/modules/alternatives/contracts/alternative';

export const useAlternatives = () => {
    const list = useRequest(alternativeApi.list, { initialData: [] });
    const invalidate = () => invalidateCache(alternativeApi.list());

    const create = useRequest(alternativeApi.create, { immediate: false });
    const update = useRequest(
        (id: string, input: UpdateAlternativeInput) => alternativeApi.update(id, input),
        { immediate: false },
    );
    const remove = useRequest(alternativeApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    update.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};
