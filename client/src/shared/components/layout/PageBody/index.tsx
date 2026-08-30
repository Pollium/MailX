import type { ReactNode } from 'react';

interface PageBodyProps{
    children: ReactNode;
    width?: 'default' | 'wide';
}

const MAX_WIDTH = {
    default: 'max-w-3xl',
    wide: 'max-w-6xl'
} as const;

const PageBody = ({ children, width = 'default' }: PageBodyProps) => (
    <div className={`mx-auto w-full px-2 pb-8 pt-3 sm:px-4 lg:py-8 ${MAX_WIDTH[width]}`}>
        {children}
    </div>
);

export default PageBody;
