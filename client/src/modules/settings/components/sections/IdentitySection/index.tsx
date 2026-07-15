import { useEffect, useState } from 'react';
import { Button, Spinner } from '@heroui/react';
import { useSession } from '@/shared/hooks/routing/useSession';
import { AccountAvatar } from '@/shared/components/layout/AccountSwitcher';
import { ROLE_LABEL } from '@/shared/utils/account';
import { ApiError } from '@/shared/services/ApiError';
import { notify } from '@/shared/services/toast';
import { UsageBar } from '@/shared/components/ui/UsageBar';
import { formatBytes } from '@/shared/utils/format';
import { useMySettings, useUpdateMySettings } from '@/modules/settings/hooks/useSettings';
import {
    SettingList,
    SettingRow,
    SettingsHeader,
} from '@/modules/settings/components/primitives';
import {
    SectionError,
    SectionLoading,
} from '@/modules/settings/components/sections/SectionState';

export const IdentitySection = () => {
    const { user } = useSession();
    const { data, loading, error } = useMySettings();
    const update = useUpdateMySettings();

    const [name, setName] = useState('');
    useEffect(() => {
        if (data) setName(data.displayedName ?? '');
    }, [data]);

    if (loading) return <SectionLoading />;
    if (error || !data) return <SectionError error={error} />;

    const dirty = name !== (data.displayedName ?? '');

    const onSave = async () => {
        try {
            await update.send({ displayedName: name });
            notify.success('Nombre actualizado.');
        } catch (err) {
            notify.error(err instanceof ApiError ? err.message : 'No se pudo guardar.');
        }
    };

    const usedPct =
        data.quotaBytes > 0
            ? Math.min(100, Math.round((data.quotaBytesUsed / data.quotaBytes) * 100))
            : 0;

    return (
        <div>
            <SettingsHeader title='Cuenta' description='Tu identidad y el uso de almacenamiento.' />

            <div className='mb-4 flex items-center gap-4 rounded-xl border bg-card p-5'>
                <AccountAvatar email={data.email} />
                <div className='min-w-0'>
                    <p className='truncate text-sm font-semibold text-foreground'>
                        {data.displayedName?.trim() || data.email.split('@')[0]}
                    </p>
                    <p className='truncate text-sm text-muted-foreground'>{data.email}</p>
                </div>
                {user && (
                    <span className='ml-auto rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground'>
                        {ROLE_LABEL[user.role]}
                    </span>
                )}
            </div>

            <SettingList>
                <SettingRow
                    label='Nombre mostrado'
                    description='Aparece como remitente en tus correos.'
                    htmlFor='displayed-name'
                    align='start'
                    control={
                        <Button
                            size='sm'
                            onPress={() => void onSave()}
                            isDisabled={!dirty || update.loading}
                        >
                            {update.loading && <Spinner size='sm' />}
                            Guardar
                        </Button>
                    }
                >
                    <input
                        id='displayed-name'
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder='Tu nombre'
                        className='h-10 w-full max-w-sm rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                    />
                </SettingRow>

                <SettingRow
                    label='Almacenamiento'
                    description={
                        data.quotaBytes > 0
                            ? `${formatBytes(data.quotaBytesUsed)} de ${formatBytes(data.quotaBytes)} usados`
                            : `${formatBytes(data.quotaBytesUsed)} usados (sin límite)`
                    }
                    align='start'
                >
                    {data.quotaBytes > 0 && (
                        <div className='space-y-1.5'>
                            <UsageBar pct={usedPct} height='thick' />
                            <p className='text-xs tabular-nums text-muted-foreground'>
                                {usedPct}% utilizado
                            </p>
                        </div>
                    )}
                </SettingRow>
            </SettingList>
        </div>
    );
};
