import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { Alternative } from '@/modules/alternatives/contracts/alternative';

// Los alternativos son create+delete (el backend no expone update).
export function getAlternativeColumns(): DataGridColumn<Alternative>[] {
    return [
        {
            id: 'name',
            header: 'Alternativo',
            allowsSorting: true,
            sortValue: (a) => a.name,
            cell: (a) => <span className='font-medium'>{a.name}</span>,
        },
        {
            id: 'domain',
            header: 'Dominio primario',
            cell: (a) => <span className='text-muted-foreground'>{a.domain}</span>,
        },
    ];
}
