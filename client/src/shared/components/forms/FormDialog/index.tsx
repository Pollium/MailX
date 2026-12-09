import Dialog from '@/shared/components/overlay/Dialog';
import Tool from '@/shared/components/ui/Tool';
import { FormEvent, ReactNode } from 'react';

interface FormDialogProps{
    isOpen: boolean;
    title: string;
    submitLabel: string;
    submitting: boolean;
    submitError: string | null;
    onSubmit: (event: FormEvent) => void;
    onClose: () => void;
    width?: 'sm' | 'md' | 'lg';
    children: ReactNode;
}

const FormDialog = ({ isOpen, title, submitLabel, submitting, submitError, onSubmit, onClose, width, children }: FormDialogProps) => (
    <Dialog isOpen={isOpen} title={title} onClose={() => !submitting && onClose()} width={width}>
        <form noValidate onSubmit={onSubmit} className='flex min-h-0 flex-col'>
            <fieldset disabled={submitting} className='flex min-h-0 flex-col gap-4 overflow-y-auto p-4'>
                {children}
            </fieldset>
            <div className='flex shrink-0 items-center gap-2 border-t border-line px-4 py-3'>
                {submitError === null ? null : <p role='alert' className='min-w-0 truncate text-xs text-danger'>{submitError}</p>}
                <span className='ms-auto flex items-center gap-1'>
                    <Tool label='Cancelar' isDisabled={submitting} onPress={onClose} />
                    <Tool type='submit' label={submitting ? 'Guardando…' : submitLabel} tone='solid' isDisabled={submitting} />
                </span>
            </div>
        </form>
    </Dialog>
);

export default FormDialog;
