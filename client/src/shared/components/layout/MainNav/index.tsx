import NavEntry from '@/shared/components/layout/NavEntry';
import NavGroup from '@/shared/components/layout/NavGroup';
import { MAIL_PLACE, MANAGER_GROUP, PlaceGroup, SERVER_GROUP, SETTINGS_PLACE } from '@/shared/config/nav';
import { useSession } from '@/shared/hooks/routing/useSession';
import { ReactNode } from 'react';

interface MainNavProps{
    top?: ReactNode;
    bottom?: ReactNode;
}

const Group = ({ group }: { group: PlaceGroup }) => (
    <NavGroup title={group.title}>
        {group.places.map((place) => <NavEntry key={place.to} place={place} />)}
    </NavGroup>
);

const MainNav = ({ top = <NavEntry place={MAIL_PLACE} />, bottom = null }: MainNavProps) => {
    const { hasPanelAccess, isGlobalAdmin } = useSession();

    return (
        <>
            <div className='flex flex-col gap-4'>{top}</div>
            {hasPanelAccess ? <Group group={MANAGER_GROUP} /> : null}
            {isGlobalAdmin ? <Group group={SERVER_GROUP} /> : null}
            <div className='mt-auto flex flex-col gap-3'>
                {bottom}
                <NavEntry place={SETTINGS_PLACE} />
            </div>
        </>
    );
};

export default MainNav;
