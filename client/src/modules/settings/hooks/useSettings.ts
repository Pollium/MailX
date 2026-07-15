import { useRequest } from 'alova/client';
import { invalidateCache } from 'alova';
import { settingsApi } from '@/modules/settings/api/api';
import type {
    UpdateMySettingsInput,
    ChangePasswordInput,
} from '@/modules/settings/contracts/settings';

// Composiciones useRequest que reflejan los hooks de react-query en
// features/settings/api.ts (useMySettings / useUpdateMySettings / useChangePassword).

const invalidateMe = () => invalidateCache(settingsApi.me());

export const useMySettings = () => useRequest(settingsApi.me);

export const useUpdateMySettings = () => {
    const update = useRequest(
        (input: UpdateMySettingsInput) => settingsApi.update(input),
        { immediate: false },
    );
    update.onSuccess(invalidateMe);
    return update;
};

export const useChangePassword = () =>
    useRequest((input: ChangePasswordInput) => settingsApi.changePassword(input), {
        immediate: false,
    });
