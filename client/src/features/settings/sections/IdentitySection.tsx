import * as React from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/auth/auth-context';
import { AccountAvatar } from '@/components/layout/AccountSwitcher';
import { ROLE_LABEL } from '@/auth/account-utils';
import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { UsageBar } from '@/components/ui/usage-bar';
import { formatBytes } from '@/features/mail/utils';
import {
    useMySettings,
    useUpdateMySettings,
} from '@/features/settings/api';
import {
    SettingList,
    SettingRow,
    SettingsHeader,
} from '@/features/settings/components';
import {
    SectionError,
    SectionLoading,
} from '@/features/settings/sections/SectionState';

export function IdentitySection() {
    const { user } = useAuth();
    const { data, isLoading, isError, error } = useMySettings();
    const update = useUpdateMySettings();

    const [name, setName] = React.useState('');
    React.useEffect(() => {
        if (data) setName(data.displayedName ?? '');
    }, [data]);

    if (isLoading) return <SectionLoading />;
    if (isError || !data) return <SectionError error={error} />;

    const dirty = name !== (data.displayedName ?? '');

    const onSave = async () => {
        try {
            await update.mutateAsync({ displayedName: name });
            toast.success('Nombre actualizado.');
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo guardar.'));
        }
    };

    const usedPct =
        data.quotaBytes > 0
            ? Math.min(100, Math.round((data.quotaBytesUsed / data.quotaBytes) * 100))
            : 0;

    return (
        <div>
            <SettingsHeader
                title="Cuenta"
                description="Tu identidad y el uso de almacenamiento."
            />

            <div className="mb-4 flex items-center gap-4 rounded-xl border bg-card p-5">
                <AccountAvatar email={data.email} />
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                        {data.displayedName?.trim() || data.email.split('@')[0]}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{data.email}</p>
                </div>
                {user && (
                    <span className="ml-auto rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                        {ROLE_LABEL[user.role]}
                    </span>
                )}
            </div>

            <SettingList>
                <SettingRow
                    label="Nombre mostrado"
                    description="Aparece como remitente en tus correos."
                    htmlFor="displayed-name"
                    align="start"
                    control={
                        <Button size="sm" onClick={() => void onSave()} disabled={!dirty || update.isPending}>
                            {update.isPending && <Spinner />}
                            Guardar
                        </Button>
                    }
                >
                    <Input
                        id="displayed-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre"
                        className="max-w-sm"
                    />
                </SettingRow>

                <SettingRow
                    label="Almacenamiento"
                    description={
                        data.quotaBytes > 0
                            ? `${formatBytes(data.quotaBytesUsed)} de ${formatBytes(data.quotaBytes)} usados`
                            : `${formatBytes(data.quotaBytesUsed)} usados (sin límite)`
                    }
                    align="start"
                >
                    {data.quotaBytes > 0 && (
                        <div className="space-y-1.5">
                            <UsageBar pct={usedPct} height="thick" />
                            <p className="text-xs tabular-nums text-muted-foreground">
                                {usedPct}% utilizado
                            </p>
                        </div>
                    )}
                </SettingRow>
            </SettingList>
        </div>
    );
}
