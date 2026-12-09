import Dialog from '@/shared/components/overlay/Dialog';
import Tool from '@/shared/components/ui/Tool';
import { ReactNode } from 'react';

interface ConfirmDialogProps{
    isOpen: boolean;
    title: string;
    confirmLabel: string;
    isBusy: boolean;
    isDanger?: boolean;
    onConfirm: () => void;
    onClose: () => void;
    children: ReactNode;
}

const ConfirmDialog = ({ isOpen, title, confirmLabel, isBusy, isDanger = true, onConfirm, onClose, children }: ConfirmDialogProps) => (
    <Dialog isOpen={isOpen} title={title} onClose={() => !isBusy && onClose()} width='sm'>
        <div className='p-4 text-sm text-muted'>{children}</div>
        <div className='flex items-center justify-end gap-1 border-t border-line px-4 py-3'>
            <Tool label='Cancelar' isDisabled={isBusy} onPress={onClose} />
            <Tool label={confirmLabel} tone={isDanger ? 'danger' : 'solid'} isDisabled={isBusy} onPress={onConfirm} />
        </div>
    </Dialog>
);

export default ConfirmDialog;
