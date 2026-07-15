import type { ColumnDef } from '@tanstack/react-table';
import type { User } from '@/shared';

import { Badge } from '@/components/ui/badge';
import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';
import { formatBytes } from '@/features/mail/utils';

interface UserColumnsOptions {
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    busyId?: string | null;
}

export function getUserColumns({
    onEdit,
    onDelete,
    busyId,
}: UserColumnsOptions): ColumnDef<User>[] {
    return [
        {
            accessorKey: 'email',
            header: 'Email',
            cell: ({ row }) => (
                <span className="font-medium">{row.original.email}</span>
            ),
        },
        {
            accessorKey: 'displayedName',
            header: 'Nombre',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.displayedName ?? '—'}
                </span>
            ),
        },
        {
            id: 'quota',
            header: 'Cuota',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {formatBytes(row.original.quotaBytesUsed, { zeroAs: '∞' })} /{' '}
                    {formatBytes(row.original.quotaBytes, { zeroAs: '∞' })}
                </span>
            ),
        },
        {
            accessorKey: 'enabled',
            header: 'Estado',
            cell: ({ row }) =>
                row.original.enabled ? (
                    <Badge variant="default">Activo</Badge>
                ) : (
                    <Badge variant="secondary">Inactivo</Badge>
                ),
        },
        {
            accessorKey: 'globalAdmin',
            header: 'Rol',
            cell: ({ row }) =>
                row.original.globalAdmin ? (
                    <Badge variant="default">Admin global</Badge>
                ) : (
                    <span className="text-muted-foreground">Usuario</span>
                ),
        },
        createRowActionsColumn<User>({
            onEdit,
            onDelete,
            rowId: (u) => u.email,
            busyId,
        }),
    ];
}
