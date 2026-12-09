import { HOME_PLACE, MAIL_PLACE, SETTINGS_PLACE } from '@/shared/config/nav';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useSidebar } from '@/shared/store/sidebar';
import { Menu } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const MobileNav = () => {
    const { hasPanelAccess } = useSession();
    const open = useSidebar((state) => state.open);
    const places = hasPanelAccess ? [MAIL_PLACE, HOME_PLACE, SETTINGS_PLACE] : [MAIL_PLACE, SETTINGS_PLACE];

    return (
        <nav aria-label='Accesos' className='flex h-14 shrink-0 items-stretch border-t border-line bg-panel lg:hidden'>
            {places.map((place) => (
                <NavLink key={place.to} to={place.to} aria-label={place.label} className={({ isActive }) => `flex flex-1 items-center justify-center ${isActive ? 'text-foreground' : 'text-muted'}`}>
                    <place.icon className='size-5' aria-hidden='true' />
                </NavLink>
            ))}
            <button type='button' aria-label='Menú' onClick={open} className='flex flex-1 items-center justify-center text-muted'>
                <Menu className='size-5' aria-hidden='true' />
            </button>
        </nav>
    );
};

export default MobileNav;
