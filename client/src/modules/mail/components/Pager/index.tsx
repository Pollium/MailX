import Tool from '@/shared/components/ui/Tool';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PagerProps{
    page: number;
    pageSize: number;
    total: number;
    isCompact?: boolean;
    onPage: (page: number) => void;
}

const Pager = ({ page, pageSize, total, isCompact = false, onPage }: PagerProps) => {
    if(total <= pageSize) return null;

    const first = page * pageSize + 1;
    const last = Math.min(total, (page + 1) * pageSize);

    return (
        <span className='flex items-center gap-0.5'>
            {isCompact ? null : <span className='px-1.5 text-xs tabular-nums text-muted'>{first}–{last} de {total}</span>}
            <Tool icon={ChevronLeft} hint='Página anterior' isDisabled={page === 0} onPress={() => onPage(page - 1)} />
            <Tool icon={ChevronRight} hint='Página siguiente' isDisabled={last >= total} onPress={() => onPage(page + 1)} />
        </span>
    );
};

export default Pager;
