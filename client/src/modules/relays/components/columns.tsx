import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { Relay } from '@/modules/relays/contracts/relay';

export function getRelayColumns(): DataGridColumn<Relay>[] {
    return [
        {
            id: 'name',
            header: 'Dominio',
            allowsSorting: true,
            sortValue: (r) => r.name,
            cell: (r) => <span className='font-medium'>{r.name}</span>,
        },
        {
            id: 'smtp',
            header: 'SMTP',
            cell: (r) => <span className='text-muted-foreground'>{r.smtp ?? '—'}</span>,
        },
        {
            id: 'comment',
            header: 'Comentario',
            cell: (r) => <span className='text-muted-foreground'>{r.comment ?? '—'}</span>,
        },
    ];
}
