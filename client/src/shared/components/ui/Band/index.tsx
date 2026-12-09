import { ReactNode } from 'react';

interface BandProps{
    children: ReactNode;
    count: number;
}

const Band = ({ children, count }: BandProps) => (
    <div className='sticky top-0 z-10 flex h-9 items-center gap-2 border-b border-line bg-band px-3 text-sm font-medium text-foreground sm:px-4'>
        {children}
        <span className='font-normal tabular-nums text-faint'>{count}</span>
    </div>
);

export default Band;
