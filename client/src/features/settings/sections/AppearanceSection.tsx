import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

import { usePreferences } from '@/app/preferences';
import type { Density, FontSize } from '@/app/preferences';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import {
    SettingList,
    SettingRow,
    SettingsHeader,
} from '@/features/settings/components';

export function AppearanceSection() {
    const { theme, setTheme } = useTheme();
    const { density, setDensity, fontSize, setFontSize, animations, setAnimations } =
        usePreferences();

    return (
        <div>
            <SettingsHeader
                title="Tema y vista"
                description="Personaliza cómo se ve la aplicación en este dispositivo."
            />
            <SettingList>
                <SettingRow
                    label="Tema"
                    description="Claro, oscuro o según tu sistema."
                    control={
                        <SegmentedControl<'light' | 'dark' | 'system'>
                            value={(theme as 'light' | 'dark' | 'system') ?? 'system'}
                            onChange={setTheme}
                            options={[
                                { value: 'light', label: <><Sun /> Claro</>, ariaLabel: 'Claro' },
                                { value: 'dark', label: <><Moon /> Oscuro</>, ariaLabel: 'Oscuro' },
                                {
                                    value: 'system',
                                    label: <><Monitor /> Sistema</>,
                                    ariaLabel: 'Sistema',
                                },
                            ]}
                        />
                    }
                />
                <SettingRow
                    label="Densidad"
                    description="Espaciado de la lista de correo."
                    control={
                        <SegmentedControl<Density>
                            value={density}
                            onChange={setDensity}
                            options={[
                                { value: 'compact', label: 'Compacta' },
                                { value: 'regular', label: 'Normal' },
                                { value: 'comfortable', label: 'Cómoda' },
                            ]}
                        />
                    }
                />
                <SettingRow
                    label="Tamaño de fuente"
                    description="Escala del texto en toda la app."
                    control={
                        <SegmentedControl<FontSize>
                            value={fontSize}
                            onChange={setFontSize}
                            options={[
                                { value: 'sm', label: 'S' },
                                { value: 'md', label: 'M' },
                                { value: 'lg', label: 'L' },
                            ]}
                        />
                    }
                />
                <SettingRow
                    label="Animaciones"
                    description="Transiciones y efectos de movimiento."
                    control={
                        <Switch checked={animations} onCheckedChange={setAnimations} />
                    }
                />
            </SettingList>
        </div>
    );
}
