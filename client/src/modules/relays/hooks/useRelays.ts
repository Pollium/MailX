import { useRequest } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { relayApi } from '@/modules/relays/api/api';
import type { UpdateRelayInput } from '@/modules/relays/contracts/relay';

export const useRelays = () => {
    const list = useRequest(relayApi.list, { initialData: [] });
    const invalidate = () => refreshList(relayApi.list(), list);

    const create = useRequest(relayApi.create, { immediate: false });
    const update = useRequest(
        (id: string, input: UpdateRelayInput) => relayApi.update(id, input),
        { immediate: false },
    );
    const remove = useRequest(relayApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    update.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};
