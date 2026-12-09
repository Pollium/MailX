import Tool from '@/shared/components/ui/Tool';
import { applyTheme, readTheme } from '@/shared/utils/theme';
import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';

const ThemeTool = () => {
    const [theme, setTheme] = useState(readTheme);
    const isDark = theme === 'dark';

    const toggle = () => {
        const next = isDark ? 'light' : 'dark';
        applyTheme(next);
        setTheme(next);
    };

    return <Tool icon={isDark ? Sun : Moon} hint={isDark ? 'Tema claro' : 'Tema oscuro'} onPress={toggle} />;
};

export default ThemeTool;
