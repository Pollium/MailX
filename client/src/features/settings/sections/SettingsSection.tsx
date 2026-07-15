import * as React from 'react';
import { toast } from 'sonner';

import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
    useMySettings,
    useUpdateMySettings,
} from '@/features/settings/api';
import { SettingsHeader } from '@/features/settings/components';
import {
    SectionError,
    SectionLoading,
} from '@/features/settings/sections/SectionState';
import type { MySettings, UpdateMySettingsInput } from '@/shared';

interface SettingsSectionState {
    data: MySettings | undefined;
    loadingNode: React.ReactNode | null;
    save: (payload: UpdateMySettingsInput, savedMessage?: string) => Promise<void>;
    isPending: boolean;
}

export function useSettingsSection(): SettingsSectionState {
    const { data, isLoading, isError, error } = useMySettings();
    const update = useUpdateMySettings();

    const save = React.useCallback(
        async (payload: UpdateMySettingsInput, savedMessage = 'Cambios guardados.') => {
            try {
                await update.mutateAsync(payload);
                toast.success(savedMessage);
            } catch (err) {
                toast.error(apiErrorMessage(err, 'No se pudo guardar.'));
            }
        },
        [update],
    );

    let loadingNode: React.ReactNode | null = null;
    if (isLoading) loadingNode = <SectionLoading />;
    else if (isError || !data) loadingNode = <SectionError error={error} />;

    return { data, loadingNode, save, isPending: update.isPending };
}

interface SettingsSectionProps {
    title: string;
    description?: string;
    children: React.ReactNode;
    onSave: () => void | Promise<void>;
    isPending: boolean;
}

export function SettingsSection({
    title,
    description,
    children,
    onSave,
    isPending,
}: SettingsSectionProps) {
    return (
        <div>
            <SettingsHeader title={title} description={description} />
            {children}
            <div className="mt-5 flex justify-end">
                <Button onClick={() => void onSave()} disabled={isPending}>
                    {isPending && <Spinner />}
                    Guardar cambios
                </Button>
            </div>
        </div>
    );
}
