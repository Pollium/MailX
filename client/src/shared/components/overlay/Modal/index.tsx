import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    size?: 'sm' | 'md' | 'lg';
    isDismissable?: boolean;
}

const SIZES: Record<NonNullable<ModalProps['size']>, string> = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
};

// Modal controlado y estilado con los tokens del tema. Se prefirió a la primitiva
// react-aria de HeroUI por previsibilidad en modo controlado (verificable sin browser).
//
// Se monta en document.body: los ancestros del layout (.glass-surface con
// backdrop-filter, .animate-enter con transform/filter) crean un containing block
// para `position: fixed`, y dentro de ellos el overlay quedaba recortado al panel
// y el diálogo centrado respecto a la altura de la página, no del viewport.
export const Modal = ({ isOpen, onClose, children, size = 'md', isDismissable = true }: ModalProps) => {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isDismissable) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, isDismissable, onClose]);

    // Foco al diálogo al abrir y de vuelta al disparador al cerrar.
    useEffect(() => {
        if (!isOpen) return;
        const previous = document.activeElement as HTMLElement | null;
        const dialog = dialogRef.current;
        if (dialog && !dialog.contains(document.activeElement)) dialog.focus({ preventScroll: true });
        return () => previous?.focus?.({ preventScroll: true });
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/50 backdrop-blur-sm'
                aria-hidden='true'
                onClick={() => isDismissable && onClose()}
            />
            <div
                ref={dialogRef}
                role='dialog'
                aria-modal='true'
                tabIndex={-1}
                className={`scrollbar-thin relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto ${SIZES[size]} rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg outline-none`}
            >
                {children}
            </div>
        </div>,
        document.body,
    );
};
