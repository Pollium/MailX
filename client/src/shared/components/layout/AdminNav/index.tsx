import { Settings } from 'lucide-react';
import NavItem from '@/shared/components/layout/NavItem';
import SidebarPanel from '@/shared/components/layout/SidebarPanel';
import { ADMIN_NAV_ITEMS, MAIL_NAV_ITEM } from '@/shared/config/nav';

interface AdminNavProps{
    active: boolean;
    hasPanelAccess: boolean;
    isGlobalAdmin: boolean;
}

const AdminNav = ({ active, hasPanelAccess, isGlobalAdmin }: AdminNavProps) => {
    const items = hasPanelAccess
        ? ADMIN_NAV_ITEMS.filter((item) => item.adminOnly ? isGlobalAdmin : true)
        : [];

    return (
        <SidebarPanel name='admin' label='Navegación principal' active={active}>
            <NavItem {...MAIL_NAV_ITEM} />

            {items.map((item) => (
                <NavItem key={item.to} icon={item.icon} label={item.label} to={item.to} end={item.end} />
            ))}

            <span className='flex-1' />

            <NavItem icon={Settings} label='Ajustes' to='/settings' />
        </SidebarPanel>
    );
};

export default AdminNav;
