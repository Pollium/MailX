import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { navItemClass } from '@/shared/utils/navItemClass';

interface NavItemProps{
    icon: LucideIcon;
    label: string;
    to: string;
    end?: boolean;
}

const NavItem = ({ icon: Icon, label, to, end = true }: NavItemProps) => (
    <NavLink to={to} end={end} className={({ isActive }) => navItemClass(isActive)}>
        {({ isActive }) => (
            <>
                {isActive ? <span aria-hidden='true' className='nav-indicator' /> : null}
                <span className='flex size-6 shrink-0 items-center justify-center'>
                    <Icon className='size-[18px]' />
                </span>
                <span className='truncate'>{label}</span>
            </>
        )}
    </NavLink>
);

export default NavItem;
