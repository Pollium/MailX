import type { ColumnDef } from '@tanstack/react-table';
import type { Token } from '@/shared';

import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';

interface TokenColumnsOptions {
    onEdit: (token: Token) => void;
    onDelete: (token: Token) => void;
    busyId?: string | null;
}

export function getTokenColumns({
    onEdit,
    onDelete,
    busyId,
}: TokenColumnsOptions): ColumnDef<Token>[] {
    return [
        {
            accessorKey: 'email',
            header: 'Usuario',
            cell: ({ row }) => (
                <span className="font-medium">{row.original.email}</span>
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
            accessorKey: 'authorizedIps',
            header: 'IPs autorizadas',
            cell: ({ row }) => {
                const ips = row.original.authorizedIps;
                return ips.length > 0 ? ips.join(', ') : 'Cualquiera';
            },
        },
        {
            accessorKey: 'createdAt',
            header: 'Creado',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.createdAt ?? '—'}
                </span>
            ),
        },
        createRowActionsColumn<Token>({
            onEdit,
            onDelete,
            rowId: (t) => t.id,
            busyId,
        }),
    ];
}
