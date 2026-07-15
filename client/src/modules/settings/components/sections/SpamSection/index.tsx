import { useEffect, useState } from 'react';
import { SettingList, SettingRow } from '@/modules/settings/components/primitives';
import { ToggleSwitch } from '@/modules/settings/components/controls/ToggleSwitch';
import { RangeSlider } from '@/modules/settings/components/controls/RangeSlider';
import {
    SettingsSection,
    useSettingsSection,
} from '@/modules/settings/components/sections/SettingsSection';

export const SpamSection = () => {
    const { data, loadingNode, save, isPending } = useSettingsSection();

    const [enabled, setEnabled] = useState(false);
    const [threshold, setThreshold] = useState(80);

    useEffect(() => {
        if (!data) return;
        setEnabled(data.spamEnabled);
        setThreshold(data.spamThreshold);
    }, [data]);

    if (loadingNode) return loadingNode;

    const sensitivity =
        threshold <= 33 ? 'Estricto' : threshold <= 66 ? 'Equilibrado' : 'Permisivo';

    return (
        <SettingsSection
            title='Antispam'
            description='Controla la sensibilidad del filtro de correo no deseado.'
            isPending={isPending}
            onSave={() =>
                save(
                    { spamEnabled: enabled, spamThreshold: threshold },
                    'Antispam actualizado.',
                )
            }
        >
            <SettingList>
                <SettingRow
                    label='Activar antispam'
                    description='Filtra automáticamente el correo no deseado.'
                    control={
                        <ToggleSwitch
                            isSelected={enabled}
                            onChange={setEnabled}
                            aria-label='Activar antispam'
                        />
                    }
                />
                <SettingRow
                    label='Umbral de detección'
                    description={`Más alto = más permisivo. Actual: ${sensitivity}.`}
                    align='start'
                >
                    <div className='flex items-center gap-4'>
                        <RangeSlider
                            value={threshold}
                            onChange={setThreshold}
                            minValue={0}
                            maxValue={100}
                            isDisabled={!enabled}
                            aria-label='Umbral antispam'
                            className={enabled ? '' : 'opacity-50'}
                        />
                        <span className='w-10 shrink-0 text-right text-sm font-semibold tabular-nums text-foreground'>
                            {threshold}
                        </span>
                    </div>
                </SettingRow>
            </SettingList>
        </SettingsSection>
    );
};
