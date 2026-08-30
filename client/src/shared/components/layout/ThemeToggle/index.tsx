import { useState } from 'react';
import { Button } from '@heroui/react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, readTheme } from '@/shared/utils/theme';

const ThemeToggle = () => {
    const [theme, setTheme] = useState(readTheme);
    const isDark = theme === 'dark';

    const toggle = () => {
        const next = isDark ? 'light' : 'dark';
        applyTheme(next);
        setTheme(next);
    };

    return (
        <Button
            isIconOnly
            variant='ghost'
            size='sm'
            aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            onPress={toggle}
            className='size-8 rounded-lg text-muted-foreground'
        >
            {isDark ? <Sun className='size-4' /> : <Moon className='size-4' />}
        </Button>
    );
};

export default ThemeToggle;
