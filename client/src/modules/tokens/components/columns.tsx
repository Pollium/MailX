import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Token } from '@/modules/tokens/contracts/token';

interface TokenColumnsOptions {
    onEdit: (token: Token) => void;
    onDelete: (token: Token) => void;
    busyId?: string | number | null;
}

export function getTokenColumns({ onEdit, onDelete, busyId }: TokenColumnsOptions): ColumnDef<Token>[] {
    return [
        {
            key: 'email',
            header: 'Usuario',
            sortable: true,
            sortValue: (t) => t.email,
            cell: (t) => <span className='font-medium'>{t.email}</span>,
        },
        {
            key: 'comment',
            header: 'Comentario',
            cell: (t) => <span className='text-muted-foreground'>{t.comment ?? '—'}</span>,
        },
        {
            key: 'authorizedIps',
            header: 'IPs autorizadas',
            cell: (t) => (t.authorizedIps.length > 0 ? t.authorizedIps.join(', ') : 'Cualquiera'),
        },
        {
            key: 'createdAt',
            header: 'Creado',
            cell: (t) => <span className='text-muted-foreground'>{t.createdAt ?? '—'}</span>,
        },
        rowActionsColumn<Token>({ onEdit, onDelete, rowId: (t) => t.id, busyId }),
    ];
}
