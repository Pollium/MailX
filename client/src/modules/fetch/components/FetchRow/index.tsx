import Row from '@/shared/components/ui/Row';
import RowMenu, { RowAction } from '@/shared/components/ui/RowMenu';
import Status from '@/shared/components/ui/Status';
import { Fetch } from '@/modules/fetch/contracts/fetch';
import { shortDate } from '@/shared/utils/format';
import { Pencil, Trash2 } from 'lucide-react';

interface FetchRowProps{
    fetch: Fetch;
    onOpen: () => void;
    onRemove: () => void;
}

const ACTIONS: RowAction[] = [
    { id: 'edit', label: 'Editar', icon: Pencil },
    { id: 'remove', label: 'Borrar', icon: Trash2, isDanger: true }
];

const stateOf = (fetch: Fetch) => {
    if(fetch.error !== null) return <Status tone='danger' label={fetch.error} />;
    if(fetch.lastCheck === null) return <Status tone='neutral' label='Sin revisar' />;

    return <Status tone='success' label={`Revisada ${shortDate(fetch.lastCheck)}`} />;
};

const FetchRow = ({ fetch, onOpen, onRemove }: FetchRowProps) => (
    <Row label={`${fetch.username} en ${fetch.host}`} onOpen={onOpen} menu={<RowMenu label={`Acciones de ${fetch.username}`} actions={ACTIONS} onAction={(id) => (id === 'edit' ? onOpen() : onRemove())} />}>
        <span className='w-10 shrink-0 font-mono text-xs uppercase text-muted'>{fetch.protocol}</span>
        <span className='min-w-0 shrink-0 truncate text-sm text-foreground sm:max-w-72'>{fetch.username}</span>
        <span className='hidden min-w-0 truncate font-mono text-xs text-muted md:inline'>{fetch.host}:{fetch.port}</span>
        <span className='ms-auto flex min-w-0 shrink-0 items-center'>{stateOf(fetch)}</span>
    </Row>
);

export default FetchRow;
