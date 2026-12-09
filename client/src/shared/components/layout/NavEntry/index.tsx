import NavItem from '@/shared/components/layout/NavItem';
import { Place } from '@/shared/config/nav';
import { useMatch } from 'react-router-dom';

interface NavEntryProps{
    place: Place;
}

const NavEntry = ({ place }: NavEntryProps) => {
    const match = useMatch({ path: place.to, end: place.end ?? false });

    return <NavItem to={place.to} label={place.label} isActive={match !== null} icon={<place.icon className='size-4 shrink-0 text-muted group-aria-[current=page]:text-foreground' aria-hidden='true' />} />;
};

export default NavEntry;
