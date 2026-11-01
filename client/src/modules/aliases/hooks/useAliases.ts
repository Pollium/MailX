import { useRequest } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { aliasApi } from '@/modules/aliases/api/api';
import type { UpdateAliasInput } from '@/modules/aliases/contracts/alias';

export const useAliases = () => {
    const list = useRequest(aliasApi.list, { initialData: [] });
    const invalidate = () => refreshList(aliasApi.list(), list);

    const create = useRequest(aliasApi.create, { immediate: false });
    const update = useRequest(
        (id: string, input: UpdateAliasInput) => aliasApi.update(id, input),
        { immediate: false },
    );
    const remove = useRequest(aliasApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    update.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};
