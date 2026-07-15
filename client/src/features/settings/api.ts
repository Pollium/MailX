import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
    ChangePasswordInput,
    MySettings,
    UpdateMySettingsInput,
} from '@/shared';

import { api } from '@/lib/api';

const ME_KEY = ['me'] as const;

export function useMySettings() {
    return useQuery({
        queryKey: ME_KEY,
        queryFn: () => api.get<MySettings>('/me'),
    });
}

export function useUpdateMySettings() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input: UpdateMySettingsInput) =>
            api.patch<void>('/me', input),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ME_KEY });
        },
    });
}

export function useChangePassword() {
    return useMutation({
        mutationFn: (input: ChangePasswordInput) =>
            api.post<void>('/me/password', input),
    });
}
