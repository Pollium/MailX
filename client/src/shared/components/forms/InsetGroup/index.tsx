import { ReactNode } from 'react';

interface InsetGroupProps{
    title?: string;
    footer?: string;
    children: ReactNode;
}

const InsetGroup = ({ title, footer, children }: InsetGroupProps) => (
    <section className='flex flex-col gap-2'>
        {title === undefined ? null : <h2 className='px-4 text-xs font-medium text-muted'>{title}</h2>}
        <div className='divide-y divide-line overflow-hidden rounded-xl border border-line bg-panel'>{children}</div>
        {footer === undefined ? null : <p className='px-4 text-xs text-pretty text-muted'>{footer}</p>}
    </section>
);

export default InsetGroup;
