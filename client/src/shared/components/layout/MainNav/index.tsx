import NavEntry from '@/shared/components/layout/NavEntry';
import NavGroup from '@/shared/components/layout/NavGroup';
import { MAIL_PLACE, MANAGER_GROUP, PlaceGroup, SERVER_GROUP, SETTINGS_PLACE } from '@/shared/config/nav';
import { useSession } from '@/shared/hooks/routing/useSession';

const Group = ({ group }: { group: PlaceGroup }) => (
    <NavGroup title={group.title}>
        {group.places.map((place) => <NavEntry key={place.to} place={place} />)}
    </NavGroup>
);

const MainNav = () => {
    const { hasPanelAccess, isGlobalAdmin } = useSession();

    return (
        <>
            <div className='flex flex-col gap-px'>
                <NavEntry place={MAIL_PLACE} />
            </div>
            {hasPanelAccess ? <Group group={MANAGER_GROUP} /> : null}
            {isGlobalAdmin ? <Group group={SERVER_GROUP} /> : null}
            <div className='mt-auto flex flex-col gap-px'>
                <NavEntry place={SETTINGS_PLACE} />
            </div>
        </>
    );
};

export default MainNav;
