import * as React from 'react';

import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { SettingList, SettingRow } from '@/features/settings/components';
import {
    SettingsSection,
    useSettingsSection,
} from '@/features/settings/sections/SettingsSection';

export function SpamSection() {
    const { data, loadingNode, save, isPending } = useSettingsSection();

    const [enabled, setEnabled] = React.useState(false);
    const [threshold, setThreshold] = React.useState(80);

    React.useEffect(() => {
        if (!data) return;
        setEnabled(data.spamEnabled);
        setThreshold(data.spamThreshold);
    }, [data]);

    if (loadingNode) return loadingNode;

    const sensitivity =
        threshold <= 33 ? 'Estricto' : threshold <= 66 ? 'Equilibrado' : 'Permisivo';

    return (
        <SettingsSection
            title="Antispam"
            description="Controla la sensibilidad del filtro de correo no deseado."
            isPending={isPending}
            onSave={() => save(
                { spamEnabled: enabled, spamThreshold: threshold },
                'Antispam actualizado.',
            )}
        >
            <SettingList>
                <SettingRow
                    label="Activar antispam"
                    description="Filtra automáticamente el correo no deseado."
                    control={<Switch checked={enabled} onCheckedChange={setEnabled} />}
                />
                <SettingRow
                    label="Umbral de detección"
                    description={`Más alto = más permisivo. Actual: ${sensitivity}.`}
                    align="start"
                >
                    <div className="flex items-center gap-4">
                        <Slider
                            value={threshold}
                            onValueChange={setThreshold}
                            min={0}
                            max={100}
                            disabled={!enabled}
                            aria-label="Umbral antispam"
                            className={enabled ? '' : 'opacity-50'}
                        />
                        <span className="w-10 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">
                            {threshold}
                        </span>
                    </div>
                </SettingRow>
            </SettingList>
        </SettingsSection>
    );
}
