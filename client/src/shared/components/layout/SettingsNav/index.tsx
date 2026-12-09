import NavEntry from '@/shared/components/layout/NavEntry';
import NavGroup from '@/shared/components/layout/NavGroup';
import { BACK_PLACE, SETTINGS_GROUPS } from '@/shared/config/nav';

const SettingsNav = () => (
    <>
        <div className='flex flex-col gap-px'>
            <NavEntry place={BACK_PLACE} />
        </div>
        {SETTINGS_GROUPS.map((group) => (
            <NavGroup key={group.title} title={group.title}>
                {group.places.map((place) => <NavEntry key={place.to} place={place} />)}
            </NavGroup>
        ))}
    </>
);

export default SettingsNav;
