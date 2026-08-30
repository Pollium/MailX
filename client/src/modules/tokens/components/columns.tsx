import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { Token } from '@/modules/tokens/contracts/token';

export function getTokenColumns(): DataGridColumn<Token>[] {
    return [
        {
            id: 'email',
            header: 'Usuario',
            allowsSorting: true,
            sortValue: (t) => t.email,
            cell: (t) => <span className='font-medium'>{t.email}</span>,
        },
        {
            id: 'comment',
            header: 'Comentario',
            cell: (t) => <span className='text-muted-foreground'>{t.comment ?? '—'}</span>,
        },
        {
            id: 'authorizedIps',
            header: 'IPs autorizadas',
            cell: (t) => (t.authorizedIps.length > 0 ? t.authorizedIps.join(', ') : 'Cualquiera'),
        },
        {
            id: 'createdAt',
            header: 'Creado',
            cell: (t) => <span className='text-muted-foreground'>{t.createdAt ?? '—'}</span>,
        },
    ];
}
