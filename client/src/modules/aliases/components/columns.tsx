import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Alias } from '@/modules/aliases/contracts/alias';

interface AliasColumnsOptions {
    onEdit: (alias: Alias) => void;
    onDelete: (alias: Alias) => void;
    busyId?: string | number | null;
}

export function getAliasColumns({ onEdit, onDelete, busyId }: AliasColumnsOptions): ColumnDef<Alias>[] {
    return [
        {
            key: 'email',
            header: 'Alias',
            sortable: true,
            sortValue: (a) => a.email,
            cell: (a) => <span className='font-medium'>{a.email}</span>,
        },
        {
            key: 'destination',
            header: 'Destinos',
            cell: (a) => <span className='text-muted-foreground'>{a.destination.join(', ')}</span>,
        },
        {
            key: 'comment',
            header: 'Comentario',
            cell: (a) => <span className='text-muted-foreground'>{a.comment ?? '—'}</span>,
        },
        {
            key: 'wildcard',
            header: 'Comodín',
            cell: (a) => (a.wildcard ? 'Sí' : 'No'),
        },
        rowActionsColumn<Alias>({ onEdit, onDelete, rowId: (a) => a.email, busyId }),
    ];
}
