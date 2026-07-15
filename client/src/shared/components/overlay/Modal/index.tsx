import { useEffect } from 'react';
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
export const Modal = ({ isOpen, onClose, children, size = 'md', isDismissable = true }: ModalProps) => {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isDismissable) onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isOpen, isDismissable, onClose]);

    if (!isOpen) return null;

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
            <div
                className='absolute inset-0 bg-black/50 backdrop-blur-sm'
                aria-hidden='true'
                onClick={() => isDismissable && onClose()}
            />
            <div
                role='dialog'
                aria-modal='true'
                className={`relative w-full ${SIZES[size]} rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg`}
            >
                {children}
            </div>
        </div>
    );
};
