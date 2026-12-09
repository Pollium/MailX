import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface NavItemProps{
    to: string;
    label: string;
    icon: ReactNode;
    isActive: boolean;
    count?: number | null;
    indent?: number;
    menu?: ReactNode;
}

const INDENT_REM = 0.75;

const NavItem = ({ to, label, icon, isActive, count = null, indent = 0, menu = null }: NavItemProps) => (
    <div className='group/item relative'>
        <Link
            to={to}
            aria-current={isActive ? 'page' : undefined}
            style={indent === 0 ? undefined : { paddingInlineStart: `${0.5 + indent * INDENT_REM}rem` }}
            className={`group flex h-7 items-center gap-2 rounded-md px-2 text-sm transition-colors ${isActive ? 'bg-pressed font-medium text-foreground' : 'text-foreground/80 hover:bg-hover'}`}
        >
            {icon}
            <span className='truncate'>{label}</span>
            {count === null || count === 0 ? null : <span className={`ms-auto text-xs tabular-nums text-faint ${menu === null ? '' : 'group-hover/item:invisible'}`}>{count}</span>}
        </Link>
        {menu === null ? null : <span className='absolute inset-y-0 end-0.5 hidden items-center group-focus-within/item:flex group-hover/item:flex group-has-[[aria-expanded=true]]/item:flex'>{menu}</span>}
    </div>
);

export default NavItem;
