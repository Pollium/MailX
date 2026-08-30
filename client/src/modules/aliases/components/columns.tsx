import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { Alias } from '@/modules/aliases/contracts/alias';

export function getAliasColumns(): DataGridColumn<Alias>[] {
    return [
        {
            id: 'email',
            header: 'Alias',
            allowsSorting: true,
            sortValue: (a) => a.email,
            cell: (a) => <span className='font-medium'>{a.email}</span>,
        },
        {
            id: 'destination',
            header: 'Destinos',
            cell: (a) => <span className='text-muted-foreground'>{a.destination.join(', ')}</span>,
        },
        {
            id: 'comment',
            header: 'Comentario',
            cell: (a) => <span className='text-muted-foreground'>{a.comment ?? '—'}</span>,
        },
        {
            id: 'wildcard',
            header: 'Comodín',
            cell: (a) => (a.wildcard ? 'Sí' : 'No'),
        },
    ];
}
