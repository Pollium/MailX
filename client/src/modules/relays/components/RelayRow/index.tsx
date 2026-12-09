import Row from '@/shared/components/ui/Row';
import RowMenu, { RowAction } from '@/shared/components/ui/RowMenu';
import { Relay } from '@/modules/relays/contracts/relay';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';

interface RelayRowProps{
    relay: Relay;
    onOpen: () => void;
    onRemove: () => void;
}

const ACTIONS: RowAction[] = [
    { id: 'edit', label: 'Editar', icon: Pencil },
    { id: 'remove', label: 'Borrar', icon: Trash2, isDanger: true }
];

const RelayRow = ({ relay, onOpen, onRemove }: RelayRowProps) => (
    <Row label={relay.name} onOpen={onOpen} menu={<RowMenu label={`Acciones de ${relay.name}`} actions={ACTIONS} onAction={(id) => (id === 'edit' ? onOpen() : onRemove())} />}>
        <span className='min-w-0 shrink-0 truncate text-sm text-foreground'>{relay.name}</span>
        <ArrowRight className='size-3.5 shrink-0 text-faint' aria-hidden='true' />
        <span className='min-w-0 truncate font-mono text-xs text-muted'>{relay.smtp === null || relay.smtp === '' ? 'Por MX' : relay.smtp}</span>
        {relay.comment === null || relay.comment === '' ? null : <span className='ms-auto hidden max-w-60 truncate text-xs text-faint sm:inline'>{relay.comment}</span>}
    </Row>
);

export default RelayRow;
