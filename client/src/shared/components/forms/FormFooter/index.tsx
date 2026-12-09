import Tool from '@/shared/components/ui/Tool';
import { ReactNode } from 'react';

interface FormFooterProps{
    submitLabel: string;
    submitting: boolean;
    submitError: string | null;
    children?: ReactNode;
}

const FormFooter = ({ submitLabel, submitting, submitError, children = null }: FormFooterProps) => (
    <div className='flex shrink-0 items-center gap-2'>
        {submitError === null ? null : <p role='alert' className='min-w-0 truncate text-xs text-danger'>{submitError}</p>}
        <span className='ms-auto flex items-center gap-1'>
            {children}
            <Tool type='submit' label={submitting ? 'Guardando…' : submitLabel} tone='solid' isDisabled={submitting} />
        </span>
    </div>
);

export default FormFooter;
