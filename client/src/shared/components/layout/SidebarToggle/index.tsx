import { Button } from '@heroui/react';
import { PanelLeft } from 'lucide-react';
import { useSidebarStore } from '@/shared/store/sidebar';

const SidebarToggle = () => {
    const collapsed = useSidebarStore((state) => state.collapsed);
    const toggle = useSidebarStore((state) => state.toggle);

    return (
        <Button
            isIconOnly
            variant='ghost'
            size='sm'
            aria-label={collapsed ? 'Mostrar navegación' : 'Ocultar navegación'}
            aria-expanded={!collapsed}
            onPress={toggle}
            className='size-8 rounded-lg text-muted-foreground'
        >
            <PanelLeft className='size-4' />
        </Button>
    );
};

export default SidebarToggle;
