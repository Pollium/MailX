import Section from '@/shared/components/ui/Section';
import SegmentedControl from '@/shared/components/ui/SegmentedControl';
import { Density, FontSize, useAppearance } from '@/shared/store/appearance';
import { applyTheme, readTheme, Theme } from '@/shared/utils/theme';
import { ReactNode, useState } from 'react';

const THEMES: { value: Theme; label: string }[] = [
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' }
];

const DENSITIES: { value: Density; label: string }[] = [
    { value: 'compact', label: 'Compacta' },
    { value: 'regular', label: 'Normal' },
    { value: 'comfortable', label: 'Amplia' }
];

const SIZES: { value: FontSize; label: string }[] = [
    { value: 'sm', label: 'Pequeño' },
    { value: 'md', label: 'Normal' },
    { value: 'lg', label: 'Grande' }
];

const Line = ({ title, detail, children }: { title: string; detail: string; children: ReactNode }) => (
    <div className='flex min-h-12 items-center gap-3 border-b border-line px-4 py-2.5 last:border-b-0'>
        <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
            <span className='text-sm text-foreground'>{title}</span>
            <span className='text-xs text-muted'>{detail}</span>
        </span>
        {children}
    </div>
);

const AppearanceForm = () => {
    const [theme, setTheme] = useState(readTheme);
    const { density, fontSize, setDensity, setFontSize } = useAppearance();

    const changeTheme = (next: Theme) => {
        applyTheme(next);
        setTheme(next);
    };

    return (
        <Section title='Interfaz' note='Se guarda en este navegador.'>
            <Line title='Tema' detail='Claro u oscuro.'>
                <SegmentedControl label='Tema' options={THEMES} value={theme} onChange={changeTheme} />
            </Line>
            <Line title='Densidad del correo' detail='Cuánto espacio ocupa cada conversación.'>
                <SegmentedControl label='Densidad' options={DENSITIES} value={density} onChange={setDensity} />
            </Line>
            <Line title='Tamaño del texto' detail='Escala toda la interfaz.'>
                <SegmentedControl label='Tamaño del texto' options={SIZES} value={fontSize} onChange={setFontSize} />
            </Line>
        </Section>
    );
};

export default AppearanceForm;
