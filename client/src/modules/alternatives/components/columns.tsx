import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Alternative } from '@/modules/alternatives/contracts/alternative';

interface AlternativeColumnsOptions {
    onEdit: (alternative: Alternative) => void;
    onDelete: (alternative: Alternative) => void;
    busyId?: string | number | null;
}

export function getAlternativeColumns({ onEdit, onDelete, busyId }: AlternativeColumnsOptions): ColumnDef<Alternative>[] {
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
        rowActionsColumn<Alternative>({ onEdit, onDelete, rowId: (a) => a.name, busyId }),
    ];
}
