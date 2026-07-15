import { Button } from '@heroui/react';
import { Modal } from '@/shared/components/overlay/Modal';
import type { ReactNode } from 'react';

interface ConfirmDeleteDialogProps<T> {
    item: T | null;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void | Promise<void>;
    pending?: boolean;
    title: string;
    describe?: (item: T) => ReactNode;
}

export function ConfirmDeleteDialog<T>({
    item,
    onOpenChange,
    onConfirm,
    pending = false,
    title,
    describe,
}: ConfirmDeleteDialogProps<T>) {
    return (
        <Modal isOpen={Boolean(item)} onClose={() => !pending && onOpenChange(false)} size='sm'>
            <div className='space-y-4'>
                <div className='space-y-1'>
                    <h2 className='text-lg font-semibold'>{title}</h2>
                    {item && describe && (
                        <p className='text-sm text-muted-foreground'>{describe(item)}</p>
                    )}
                </div>
                <div className='flex justify-end gap-2'>
                    <Button variant='ghost' onPress={() => onOpenChange(false)} isDisabled={pending}>
                        Cancelar
                    </Button>
                    <Button variant='danger' onPress={() => void onConfirm()} isPending={pending}>
                        Borrar
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
