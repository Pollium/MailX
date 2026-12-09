import { ReactNode } from 'react';

interface PageBodyProps{
    children: ReactNode;
    width?: 'default' | 'wide';
}

const MAX_WIDTH = {
    default: 'max-w-3xl',
    wide: 'max-w-6xl'
} as const;

const PageBody = ({ children, width = 'default' }: PageBodyProps) => (
    <div className='min-h-0 flex-1 overflow-y-auto'>
        <div className={`mx-auto w-full px-4 pb-8 pt-6 lg:py-8 ${MAX_WIDTH[width]}`}>
            {children}
        </div>
    </div>
);

export default PageBody;
