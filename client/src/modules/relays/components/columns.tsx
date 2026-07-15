import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Relay } from '@/modules/relays/contracts/relay';

interface RelayColumnsOptions {
    onEdit: (relay: Relay) => void;
    onDelete: (relay: Relay) => void;
    busyId?: string | number | null;
}

export function getRelayColumns({ onEdit, onDelete, busyId }: RelayColumnsOptions): ColumnDef<Relay>[] {
    return [
        {
            key: 'name',
            header: 'Dominio',
            sortable: true,
            sortValue: (r) => r.name,
            cell: (r) => <span className='font-medium'>{r.name}</span>,
        },
        {
            key: 'smtp',
            header: 'SMTP',
            cell: (r) => <span className='text-muted-foreground'>{r.smtp ?? '—'}</span>,
        },
        {
            key: 'comment',
            header: 'Comentario',
            cell: (r) => <span className='text-muted-foreground'>{r.comment ?? '—'}</span>,
        },
        rowActionsColumn<Relay>({ onEdit, onDelete, rowId: (r) => r.name, busyId }),
    ];
}
