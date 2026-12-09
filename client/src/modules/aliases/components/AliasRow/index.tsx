import Pill from '@/shared/components/ui/Pill';
import Row from '@/shared/components/ui/Row';
import RowMenu, { RowAction } from '@/shared/components/ui/RowMenu';
import { Alias } from '@/modules/aliases/contracts/alias';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';

interface AliasRowProps{
    alias: Alias;
    onOpen: () => void;
    onRemove: () => void;
}

const ACTIONS: RowAction[] = [
    { id: 'edit', label: 'Editar', icon: Pencil },
    { id: 'remove', label: 'Borrar', icon: Trash2, isDanger: true }
];

const AliasRow = ({ alias, onOpen, onRemove }: AliasRowProps) => (
    <Row label={alias.email} onOpen={onOpen} menu={<RowMenu label={`Acciones de ${alias.email}`} actions={ACTIONS} onAction={(id) => (id === 'edit' ? onOpen() : onRemove())} />}>
        <span className='min-w-0 shrink-0 truncate text-sm text-foreground sm:max-w-72'>{alias.email}</span>
        <ArrowRight className='size-3.5 shrink-0 text-faint' aria-hidden='true' />
        <span className='min-w-0 truncate text-sm text-muted'>{alias.destination.join(', ')}</span>
        <span className='ms-auto hidden shrink-0 items-center gap-2.5 sm:flex'>
            {alias.comment === null || alias.comment === '' ? null : <span className='max-w-48 truncate text-xs text-faint'>{alias.comment}</span>}
            {alias.wildcard ? <Pill>Comodín</Pill> : null}
        </span>
    </Row>
);

export default AliasRow;
