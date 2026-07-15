import type { ColumnDef } from '@tanstack/react-table';
import { AlertCircle, Lock } from 'lucide-react';
import type { Fetch } from '@/shared';

import { Badge } from '@/components/ui/badge';
import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';

interface FetchColumnsOptions {
    onEdit: (fetch: Fetch) => void;
    onDelete: (fetch: Fetch) => void;
    busyId?: number | null;
}

function shortDate(iso: string | null): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
}

export function getFetchColumns({
    onEdit,
    onDelete,
    busyId,
}: FetchColumnsOptions): ColumnDef<Fetch>[] {
    return [
        {
            accessorKey: 'username',
            header: 'Cuenta',
            cell: ({ row }) => {
                const f = row.original;
                return (
                    <span className="font-medium">
                        {f.username}@{f.host}:{f.port}
                    </span>
                );
            },
        },
        {
            accessorKey: 'userEmail',
            header: 'Buzón local',
            cell: ({ row }) => (
                <span className="text-muted-foreground">{row.original.userEmail}</span>
            ),
        },
        {
            accessorKey: 'protocol',
            header: 'Protocolo',
            cell: ({ row }) => {
                const f = row.original;
                return (
                    <div className="flex items-center gap-1.5">
                        <Badge variant="secondary">{f.protocol.toUpperCase()}</Badge>
                        {f.tls && (
                            <span
                                className="inline-flex items-center text-muted-foreground"
                                title="TLS activo"
                            >
                                <Lock className="h-3.5 w-3.5" />
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'lastCheck',
            header: 'Último chequeo',
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {shortDate(row.original.lastCheck)}
                </span>
            ),
        },
        {
            accessorKey: 'error',
            header: 'Estado',
            enableSorting: false,
            cell: ({ row }) => {
                const error = row.original.error;
                if (!error) return <span className="text-muted-foreground">OK</span>;
                return (
                    <span
                        className="inline-flex items-center gap-1 text-destructive"
                        title={error}
                    >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span className="max-w-[16rem] truncate">{error}</span>
                    </span>
                );
            },
        },
        createRowActionsColumn<Fetch>({
            onEdit,
            onDelete,
            rowId: (f) => f.id,
            busyId,
        }),
    ];
}
