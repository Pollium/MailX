import { useCallback } from 'react';
import type { ReactNode } from 'react';
import { Button, Spinner } from '@heroui/react';
import { ApiError } from '@/shared/services/ApiError';
import { notify } from '@/shared/services/toast';
import { useMySettings, useUpdateMySettings } from '@/modules/settings/hooks/useSettings';
import { SettingsHeader } from '@/modules/settings/components/primitives';
import {
    SectionError,
    SectionLoading,
} from '@/modules/settings/components/sections/SectionState';
import type {
    MySettings,
    UpdateMySettingsInput,
} from '@/modules/settings/contracts/settings';

interface SettingsSectionState {
    data: MySettings | undefined;
    loadingNode: ReactNode | null;
    save: (payload: UpdateMySettingsInput, savedMessage?: string) => Promise<void>;
    isPending: boolean;
}

export const useSettingsSection = (): SettingsSectionState => {
    const { data, loading, error } = useMySettings();
    const update = useUpdateMySettings();

    const save = useCallback(
        async (payload: UpdateMySettingsInput, savedMessage = 'Cambios guardados.') => {
            try {
                await update.send(payload);
                notify.success(savedMessage);
            } catch (err) {
                notify.error(err instanceof ApiError ? err.message : 'No se pudo guardar.');
            }
        },
        [update],
    );

    let loadingNode: ReactNode | null = null;
    if (loading) loadingNode = <SectionLoading />;
    else if (error || !data) loadingNode = <SectionError error={error} />;

    return { data, loadingNode, save, isPending: update.loading };
};

interface SettingsSectionProps {
    title: string;
    description?: string;
    children: ReactNode;
    onSave: () => void | Promise<void>;
    isPending: boolean;
}

export const SettingsSection = ({
    title,
    description,
    children,
    onSave,
    isPending,
}: SettingsSectionProps) => (
    <div>
        <SettingsHeader title={title} description={description} />
        {children}
        <div className='mt-5 flex justify-end'>
            <Button onPress={() => void onSave()} isDisabled={isPending}>
                {isPending && <Spinner size='sm' />}
                Guardar cambios
            </Button>
        </div>
    </div>
);
