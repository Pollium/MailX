import { useRequest } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { tokenApi } from '@/modules/tokens/api/api';
import type { UpdateTokenInput } from '@/modules/tokens/contracts/token';

export const useTokens = () => {
    const list = useRequest(tokenApi.list, { initialData: [] });
    const invalidate = () => refreshList(tokenApi.list(), list);

    const create = useRequest(tokenApi.create, { immediate: false });
    const update = useRequest(
        (id: string, input: UpdateTokenInput) => tokenApi.update(id, input),
        { immediate: false },
    );
    const remove = useRequest(tokenApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    update.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};
