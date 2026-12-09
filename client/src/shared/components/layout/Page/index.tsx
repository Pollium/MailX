import { ReactNode } from 'react';

interface PageProps{
    bar: ReactNode;
    children: ReactNode;
}

const Page = ({ bar, children }: PageProps) => (
    <div className='flex min-h-0 flex-1 flex-col'>
        {bar}
        <div className='min-h-0 flex-1 overflow-y-auto pb-10'>{children}</div>
    </div>
);

export default Page;
