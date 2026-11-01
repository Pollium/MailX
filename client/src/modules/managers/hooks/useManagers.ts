import { useRequest, useWatcher } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { managerApi } from '@/modules/managers/api/api';
import type { CreateManagerInput } from '@/modules/managers/contracts/manager';

export const useManagers = (domain: string) => {
    const list = useWatcher(() => managerApi.list(domain), [domain], {
        immediate: Boolean(domain),
        initialData: [],
    });

    const invalidate = () => refreshList(managerApi.list(domain), list);
    const add = useRequest((input: CreateManagerInput) => managerApi.add(domain, input), {
        immediate: false,
    });
    const remove = useRequest((email: string) => managerApi.remove(domain, email), {
        immediate: false,
    });

    add.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, add, remove };
};
