import NavItem from '@/shared/components/layout/NavItem';
import SidebarPanel from '@/shared/components/layout/SidebarPanel';
import { SETTINGS_BACK_ITEM, SETTINGS_NAV_ITEMS } from '@/shared/config/nav';

interface SettingsNavProps{
    active: boolean;
}

const SettingsNav = ({ active }: SettingsNavProps) => (
    <SidebarPanel name='settings' label='Ajustes' active={active}>
        <NavItem {...SETTINGS_BACK_ITEM} />

        {SETTINGS_NAV_ITEMS.map((item) => (
            <NavItem key={item.to} icon={item.icon} label={item.label} to={item.to} />
        ))}
    </SidebarPanel>
);

export default SettingsNav;
