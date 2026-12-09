import Tool from '@/shared/components/ui/Tool';
import { X } from 'lucide-react';
import { ReactNode } from 'react';
import { ScrollShadow } from '@heroui/react';

interface PeekProps{
    title: ReactNode;
    label: string;
    actions?: ReactNode;
    onClose: () => void;
    children: ReactNode;
}

const Peek = ({ title, label, actions = null, onClose, children }: PeekProps) => (
    <aside aria-label={label} className='fixed inset-0 z-30 flex flex-col bg-panel lg:static lg:z-auto lg:w-[26rem] lg:shrink-0 lg:border-s lg:border-line'>
        <div className='flex h-11 shrink-0 items-center gap-2 border-b border-line px-3'>
            <span className='flex min-w-0 items-center gap-2 text-sm font-medium'>{title}</span>
            <span className='ms-auto flex items-center gap-0.5'>
                {actions}
                <Tool icon={X} hint='Cerrar' onPress={onClose} />
            </span>
        </div>
        <ScrollShadow hideScrollBar size={24} className='flex min-h-0 flex-1 flex-col gap-7 px-4 pb-10 pt-4'>{children}</ScrollShadow>
    </aside>
);

export default Peek;
