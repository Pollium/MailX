import Tool from '@/shared/components/ui/Tool';
import { X } from 'lucide-react';
import { ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface DialogProps{
    isOpen: boolean;
    title: string;
    onClose: () => void;
    width?: 'sm' | 'md' | 'lg';
    children: ReactNode;
}

const WIDTHS = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl'
} as const;

const Dialog = ({ isOpen, title, onClose, width = 'md', children }: DialogProps) => {
    const panel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if(!isOpen) return;

        const onKey = (event: KeyboardEvent) => {
            if(event.key === 'Escape') onClose();
        };
        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        if(panel.current !== null && !panel.current.contains(document.activeElement)) panel.current.focus({ preventScroll: true });
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('keydown', onKey);
            previous?.focus({ preventScroll: true });
        };
    }, [isOpen, onClose]);

    if(!isOpen) return null;

    return createPortal(
        <div className='fixed inset-0 z-50 flex items-start justify-center px-3 pt-[12vh]'>
            <div aria-hidden='true' onClick={onClose} className='absolute inset-0 bg-black/25 dark:bg-black/55' />
            <div ref={panel} role='dialog' aria-modal='true' aria-label={title} tabIndex={-1} className={`relative flex max-h-[76vh] w-full flex-col overflow-hidden rounded-xl border border-line bg-raised shadow-2xl outline-none ${WIDTHS[width]}`}>
                <div className='flex h-12 shrink-0 items-center gap-2 border-b border-line pe-2 ps-4'>
                    <h2 className='truncate text-sm font-medium'>{title}</h2>
                    <span className='ms-auto'>
                        <Tool icon={X} hint='Cerrar' onPress={onClose} />
                    </span>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
};

export default Dialog;
