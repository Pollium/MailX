import type { ColumnDef } from '@tanstack/react-table';
import type { Relay } from '@/shared';

import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';

interface RelayColumnsOptions {
    onEdit: (relay: Relay) => void;
    onDelete: (relay: Relay) => void;
    canManage: boolean;
    busyId?: string | null;
}

export function getRelayColumns({
    onEdit,
    onDelete,
    canManage,
    busyId,
}: RelayColumnsOptions): ColumnDef<Relay>[] {
    const columns: ColumnDef<Relay>[] = [
        {
            accessorKey: 'name',
            header: 'Dominio',
            cell: ({ row }) => (
                <span className="font-medium">{row.original.name}</span>
            ),
        },
        {
            accessorKey: 'smtp',
            header: 'SMTP',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.smtp ?? '—'}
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
    ];

    if (canManage) {
        columns.push(
            createRowActionsColumn<Relay>({
                onEdit,
                onDelete,
                rowId: (r) => r.name,
                busyId,
            }),
        );
    }

    return columns;
}
