import { ChevronDown } from 'lucide-react';
import { ReactNode, useState } from 'react';

interface NavGroupProps{
    title: string;
    action?: ReactNode;
    children: ReactNode;
}

const NavGroup = ({ title, action = null, children }: NavGroupProps) => {
    const [isOpen, setOpen] = useState(true);

    return (
        <div className='flex flex-col gap-px'>
            <div className='group/title flex h-7 items-center'>
                <button type='button' aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className='flex h-full min-w-0 flex-1 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted hover:bg-hover'>
                    {title}
                    <ChevronDown className={`size-3 transition-transform ${isOpen ? '' : '-rotate-90'}`} aria-hidden='true' />
                </button>
                {action === null ? null : <span className='ms-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover/title:opacity-100'>{action}</span>}
            </div>
            {isOpen ? children : null}
        </div>
    );
};

export default NavGroup;
