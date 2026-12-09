import FormFooter from '@/shared/components/forms/FormFooter';
import Section from '@/shared/components/ui/Section';
import { FormEvent, ReactNode } from 'react';

interface FormCardProps{
    title: string;
    note?: string;
    submitLabel?: string;
    submitting: boolean;
    submitError: string | null;
    onSubmit: (event: FormEvent) => void;
    children: ReactNode;
}

const FormCard = ({ title, note, submitLabel = 'Guardar', submitting, submitError, onSubmit, children }: FormCardProps) => (
    <Section title={title} note={note}>
        <form noValidate onSubmit={onSubmit}>
            <fieldset disabled={submitting} className='flex flex-col gap-4 p-4'>
                {children}
            </fieldset>
            <div className='border-t border-line bg-band px-4 py-2.5'>
                <FormFooter submitLabel={submitLabel} submitting={submitting} submitError={submitError} />
            </div>
        </form>
    </Section>
);

export default FormCard;
