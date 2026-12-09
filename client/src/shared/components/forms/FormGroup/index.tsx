import { ReactNode } from 'react';

const FormGroup = ({ title, children }: { title: string; children: ReactNode }) => (
    <fieldset className='flex flex-col gap-4'>
        <legend className='mb-3 w-full border-b border-line pb-2 text-xs font-medium text-muted'>{title}</legend>
        {children}
    </fieldset>
);

export default FormGroup;
