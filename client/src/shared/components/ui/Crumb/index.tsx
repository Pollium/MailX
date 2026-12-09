import { LucideIcon } from 'lucide-react';

interface CrumbProps{
    icon: LucideIcon;
    label: string;
    count?: number | null;
}

const Crumb = ({ icon: Icon, label, count = null }: CrumbProps) => (
    <span className='flex min-w-0 items-center gap-2 text-sm font-medium text-foreground'>
        <Icon className='size-4 shrink-0 text-muted' aria-hidden='true' />
        <span className='truncate'>{label}</span>
        {count === null ? null : <span className='font-normal tabular-nums text-faint'>{count}</span>}
    </span>
);

export default Crumb;
