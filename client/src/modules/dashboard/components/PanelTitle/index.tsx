import { ReactNode } from 'react';

interface PanelTitleProps{
    children: string;
    aside?: ReactNode;
}

const PanelTitle = ({ children, aside = null }: PanelTitleProps) => (
    <div className='flex h-10 items-center gap-2 border-b border-line px-4 sm:px-6'>
        <h2 className='text-sm font-medium'>{children}</h2>
        <span className='ms-auto text-xs text-faint'>{aside}</span>
    </div>
);

export default PanelTitle;
