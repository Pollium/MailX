import FormFooter from '@/shared/components/forms/FormFooter';
import Dialog from '@/shared/components/overlay/Dialog';
import Tool from '@/shared/components/ui/Tool';
import { FormEvent, ReactNode } from 'react';

interface FormDialogProps{
    isOpen: boolean;
    title: string;
    submitLabel: string;
    submitting: boolean;
    submitError: string | null;
    busyLabel?: string;
    actions?: ReactNode;
    onSubmit: (event: FormEvent) => void;
    onClose: () => void;
    width?: 'sm' | 'md' | 'lg';
    children: ReactNode;
}

const FormDialog = ({ isOpen, title, submitLabel, submitting, submitError, busyLabel, actions, onSubmit, onClose, width, children }: FormDialogProps) => (
    <Dialog isOpen={isOpen} title={title} onClose={() => !submitting && onClose()} width={width}>
        <form noValidate onSubmit={onSubmit} className='flex min-h-0 flex-1 flex-col'>
            <div className='min-h-0 flex-1 overflow-y-auto'>
                <fieldset disabled={submitting} className='flex flex-col gap-4 p-4'>
                    {children}
                </fieldset>
            </div>
            <div className='border-t border-line px-4 py-3'>
                <FormFooter submitLabel={submitLabel} submitting={submitting} submitError={submitError} busyLabel={busyLabel}>
                    {actions ?? <Tool label='Cancelar' isDisabled={submitting} onPress={onClose} />}
                </FormFooter>
            </div>
        </form>
    </Dialog>
);

export default FormDialog;
