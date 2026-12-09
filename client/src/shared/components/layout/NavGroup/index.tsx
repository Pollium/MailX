import { ChevronDown } from 'lucide-react';
import { ReactNode, useState } from 'react';

interface NavGroupProps{
    title: string;
    children: ReactNode;
}

const NavGroup = ({ title, children }: NavGroupProps) => {
    const [isOpen, setOpen] = useState(true);

    return (
        <div className='flex flex-col gap-px'>
            <button type='button' aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className='flex h-7 items-center gap-1 rounded-md px-2 text-meta font-medium text-muted hover:bg-hover'>
                {title}
                <ChevronDown className={`size-3 transition-transform ${isOpen ? '' : '-rotate-90'}`} aria-hidden='true' />
            </button>
            {isOpen ? children : null}
        </div>
    );
};

export default NavGroup;
