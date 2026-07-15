import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Alternative } from '@/modules/alternatives/contracts/alternative';

interface AlternativeColumnsOptions {
    onDelete: (alternative: Alternative) => void;
    busyId?: string | number | null;
    canManage: boolean;
}

// Los alternativos son create+delete (el backend no expone update).
export function getAlternativeColumns({ onDelete, busyId, canManage }: AlternativeColumnsOptions): ColumnDef<Alternative>[] {
    return [
        {
            key: 'name',
            header: 'Alternativo',
            sortable: true,
            sortValue: (a) => a.name,
            cell: (a) => <span className='font-medium'>{a.name}</span>,
        },
        {
            key: 'domain',
            header: 'Dominio primario',
            cell: (a) => <span className='text-muted-foreground'>{a.domain}</span>,
        },
        ...(canManage
            ? [rowActionsColumn<Alternative>({ onDelete, rowId: (a) => a.name, busyId })]
            : []),
    ];
}
