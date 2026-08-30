import { ScrollShadow } from '@heroui/react';
import type { ReactNode } from 'react';
import { useFocusOnActivate } from '@/shared/hooks/useFocusOnActivate';

interface SidebarPanelProps{
    name: string;
    label: string;
    active: boolean;
    children: ReactNode;
}

const SidebarPanel = ({ name, label, active, children }: SidebarPanelProps) => {
    const panel = useFocusOnActivate<HTMLElement>(active);

    return (
        <nav
            ref={panel}
            inert={!active}
            aria-label={label}
            data-state={active ? 'active' : 'idle'}
            className={`sidebar-panel sidebar-panel--${name} flex min-h-0 flex-col`}
        >
            <ScrollShadow hideScrollBar className='sidebar-items flex min-h-0 flex-1 flex-col gap-0.5'>
                {children}
            </ScrollShadow>
        </nav>
    );
};

export default SidebarPanel;
