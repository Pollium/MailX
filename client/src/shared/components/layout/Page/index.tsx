import { ReactNode } from 'react';
import { ScrollShadow } from '@heroui/react';

interface PageProps{
    bar: ReactNode;
    children: ReactNode;
}

const Page = ({ bar, children }: PageProps) => (
    <div className='flex min-h-0 flex-1 flex-col'>
        {bar}
        <ScrollShadow hideScrollBar size={24} className='min-h-0 flex-1 pb-10'>{children}</ScrollShadow>
    </div>
);

export default Page;
