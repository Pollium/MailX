import type { ColumnDef } from '@tanstack/react-table';
import type { Alias } from '@/shared';

import { Badge } from '@/components/ui/badge';
import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';

interface AliasColumnsOptions {
    onEdit: (alias: Alias) => void;
    onDelete: (alias: Alias) => void;
    busyId?: string | null;
}

export function getAliasColumns({
    onEdit,
    onDelete,
    busyId,
}: AliasColumnsOptions): ColumnDef<Alias>[] {
    return [
        {
            accessorKey: 'email',
            header: 'Alias',
            cell: ({ row }) => (
                <span className="font-medium">{row.original.email}</span>
            ),
        },
        {
            accessorKey: 'destination',
            header: 'Destinos',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.destination.join(', ')}
                </span>
            ),
        },
        {
            accessorKey: 'comment',
            header: 'Comentario',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.comment ?? '—'}
                </span>
            ),
        },
        {
            accessorKey: 'wildcard',
            header: 'Comodín',
            cell: ({ row }) =>
                row.original.wildcard ? (
                    <Badge variant="default">Sí</Badge>
                ) : (
                    <Badge variant="secondary">No</Badge>
                ),
        },
        createRowActionsColumn<Alias>({
            onEdit,
            onDelete,
            rowId: (a) => a.email,
            busyId,
        }),
    ];
}
