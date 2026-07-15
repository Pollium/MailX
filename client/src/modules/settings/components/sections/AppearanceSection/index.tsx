import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme } from '@/shared/utils/theme';
import type { Theme } from '@/shared/utils/theme';
import { usePreferences } from '@/app/preferences';
import type { Density, FontSize } from '@/app/preferences';
import { SegmentedControl } from '@/shared/components/ui/SegmentedControl';
import { ToggleSwitch } from '@/modules/settings/components/controls/ToggleSwitch';
import {
    SettingList,
    SettingRow,
    SettingsHeader,
} from '@/modules/settings/components/primitives';

// Lee el tema actual desde el DOM (lo aplica initTheme al arrancar la app).
const readTheme = (): Theme =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light';

export const AppearanceSection = () => {
    const [theme, setThemeState] = useState<Theme>(readTheme);
    const { density, setDensity, fontSize, setFontSize, animations, setAnimations } =
        usePreferences();

    const changeTheme = (value: Theme) => {
        applyTheme(value);
        setThemeState(value);
    };

    return (
        <div>
            <SettingsHeader
                title='Tema y vista'
                description='Personaliza cómo se ve la aplicación en este dispositivo.'
            />
            <SettingList>
                <SettingRow
                    label='Tema'
                    description='Claro u oscuro.'
                    control={
                        <SegmentedControl<Theme>
                            value={theme}
                            onChange={changeTheme}
                            label='Tema'
                            options={[
                                { value: 'light', label: <><Sun /> Claro</>, ariaLabel: 'Claro' },
                                { value: 'dark', label: <><Moon /> Oscuro</>, ariaLabel: 'Oscuro' },
                            ]}
                        />
                    }
                />
                <SettingRow
                    label='Densidad'
                    description='Espaciado de la lista de correo.'
                    control={
                        <SegmentedControl<Density>
                            value={density}
                            onChange={setDensity}
                            label='Densidad'
                            options={[
                                { value: 'compact', label: 'Compacta' },
                                { value: 'regular', label: 'Normal' },
                                { value: 'comfortable', label: 'Cómoda' },
                            ]}
                        />
                    }
                />
                <SettingRow
                    label='Tamaño de fuente'
                    description='Escala del texto en toda la app.'
                    control={
                        <SegmentedControl<FontSize>
                            value={fontSize}
                            onChange={setFontSize}
                            label='Tamaño de fuente'
                            options={[
                                { value: 'sm', label: 'S' },
                                { value: 'md', label: 'M' },
                                { value: 'lg', label: 'L' },
                            ]}
                        />
                    }
                />
                <SettingRow
                    label='Animaciones'
                    description='Transiciones y efectos de movimiento.'
                    control={
                        <ToggleSwitch
                            isSelected={animations}
                            onChange={setAnimations}
                            aria-label='Animaciones'
                        />
                    }
                />
            </SettingList>
        </div>
    );
};
