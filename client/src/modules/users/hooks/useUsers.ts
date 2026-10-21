import { useRequest } from 'alova/client';
import { refreshList } from '@/shared/services/crud';
import { userApi } from '@/modules/users/api/api';
import type { UpdateUserInput } from '@/modules/users/contracts/user';

export const useUsers = () => {
    const list = useRequest(userApi.list, { initialData: [] });
    const invalidate = () => refreshList(userApi.list(), list);

    const create = useRequest(userApi.create, { immediate: false });
    const update = useRequest(
        (email: string, input: UpdateUserInput) => userApi.update(email, input),
        { immediate: false },
    );
    const remove = useRequest(userApi.remove, { immediate: false });

    create.onSuccess(invalidate);
    update.onSuccess(invalidate);
    remove.onSuccess(invalidate);

    return { list, create, update, remove };
};
