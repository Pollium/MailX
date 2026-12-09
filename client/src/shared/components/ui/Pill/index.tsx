import { ReactNode } from 'react';

const Pill = ({ children }: { children: ReactNode }) => (
    <span className='inline-flex h-5.5 shrink-0 items-center gap-1.5 rounded-full border border-line px-2 text-xs text-foreground/80'>{children}</span>
);

export default Pill;
