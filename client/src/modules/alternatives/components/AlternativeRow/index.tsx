import Tool from '@/shared/components/ui/Tool';
import { Alternative } from '@/modules/alternatives/contracts/alternative';
import { ArrowRight, Trash2 } from 'lucide-react';

interface AlternativeRowProps{
    alternative: Alternative;
    onRemove: () => void;
}

const AlternativeRow = ({ alternative, onRemove }: AlternativeRowProps) => (
    <div className='flex h-10 items-center gap-3 border-b border-line/60 pe-2 ps-3 sm:ps-4'>
        <span className='min-w-0 truncate text-sm text-foreground'>{alternative.name}</span>
        <ArrowRight className='size-3.5 shrink-0 text-faint' aria-hidden='true' />
        <span className='min-w-0 truncate text-sm text-muted'>{alternative.domain}</span>
        <span className='ms-auto'>
            <Tool icon={Trash2} hint={`Borrar ${alternative.name}`} onPress={onRemove} />
        </span>
    </div>
);

export default AlternativeRow;
