import type { ColumnDef } from '@tanstack/react-table';
import type { Alternative } from '@/shared';

import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';

interface AlternativeColumnsOptions {
    onDelete: (alternative: Alternative) => void;
    canManage: boolean;
    busyId?: string | null;
}

export function getAlternativeColumns({
    onDelete,
    canManage,
    busyId,
}: AlternativeColumnsOptions): ColumnDef<Alternative>[] {
    const columns: ColumnDef<Alternative>[] = [
        {
            accessorKey: 'name',
            header: 'Alternativo',
            cell: ({ row }) => (
                <span className="font-medium">{row.original.name}</span>
            ),
        },
        {
            accessorKey: 'domain',
            header: 'Dominio primario',
            cell: ({ row }) => (
                <span className="text-muted-foreground">{row.original.domain}</span>
            ),
        },
    ];

    if (canManage) {
        columns.push(
            createRowActionsColumn<Alternative>({
                onDelete,
                rowId: (a) => a.name,
                busyId,
            }),
        );
    }

    return columns;
}
