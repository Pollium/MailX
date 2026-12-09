import { ReactNode } from 'react';

interface PropertyProps{
    label: string;
    children: ReactNode;
}

const Property = ({ label, children }: PropertyProps) => (
    <div className='grid min-h-8 grid-cols-[9rem_minmax(0,1fr)] items-center gap-2'>
        <span className='text-xs text-muted'>{label}</span>
        <div className='flex min-h-7 min-w-0 flex-wrap items-center gap-1.5 text-sm text-foreground'>{children}</div>
    </div>
);

export default Property;
