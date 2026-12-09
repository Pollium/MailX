import { ReactNode } from 'react';

interface RowProps{
    label: string;
    onOpen: () => void;
    children: ReactNode;
    menu?: ReactNode;
}

const Row = ({ label, onOpen, children, menu = null }: RowProps) => (
    <div className='flex h-(--row-height) items-center border-b border-line/60 pe-2 transition-colors hover:bg-hover'>
        <button type='button' aria-label={label} onClick={onOpen} className='flex h-full min-w-0 flex-1 items-center gap-3 ps-3 text-start outline-none focus-visible:bg-hover sm:ps-4'>
            {children}
        </button>
        {menu}
    </div>
);

export default Row;
