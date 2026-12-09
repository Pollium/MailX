import { Place } from '@/shared/config/nav';
import { NavLink } from 'react-router-dom';

interface NavEntryProps{
    place: Place;
    count?: number | null;
}

const NavEntry = ({ place, count = null }: NavEntryProps) => (
    <NavLink
        to={place.to}
        end={place.end ?? false}
        className={({ isActive }) => `group flex h-7 items-center gap-2 rounded-md px-2 text-body transition-colors ${isActive ? 'bg-pressed font-medium text-foreground' : 'text-foreground/80 hover:bg-hover'}`}
    >
        <place.icon className='size-4 shrink-0 text-muted group-aria-[current=page]:text-foreground' aria-hidden='true' />
        <span className='truncate'>{place.label}</span>
        {count === null || count === 0 ? null : <span className='ms-auto text-meta tabular-nums text-faint'>{count}</span>}
    </NavLink>
);

export default NavEntry;
