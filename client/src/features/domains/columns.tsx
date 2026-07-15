import type { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import type { DnsCheckStatus, Domain } from '@/shared';

import { Badge } from '@/components/ui/badge';
import { createRowActionsColumn } from '@/components/crud/RowActionsColumn';
import { DnsStatusDot } from '@/features/domains/DnsStatusBadge';

interface DomainColumnsOptions {
    onEdit: (domain: Domain) => void;
    onDelete: (domain: Domain) => void;
    canManage: boolean;
    busyId?: string | null;
    dnsStatus?: Map<string, DnsCheckStatus>;
}

function formatLimit(value: number): string {
    return value < 0 ? '∞' : String(value);
}

export function getDomainColumns({
    onEdit,
    onDelete,
    canManage,
    busyId,
    dnsStatus,
}: DomainColumnsOptions): ColumnDef<Domain>[] {
    const columns: ColumnDef<Domain>[] = [
        {
            accessorKey: 'name',
            header: 'Dominio',
            cell: ({ row }) => (
                <Link
                    to={`/domains/${encodeURIComponent(row.original.name)}`}
                    className="font-medium hover:underline"
                >
                    {row.original.name}
                </Link>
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
            accessorKey: 'maxUsers',
            header: 'Usuarios',
            cell: ({ row }) => formatLimit(row.original.maxUsers),
        },
        {
            accessorKey: 'maxAliases',
            header: 'Alias',
            cell: ({ row }) => formatLimit(row.original.maxAliases),
        },
        {
            id: 'dns',
            header: 'DNS',
            enableSorting: false,
            cell: ({ row }) => (
                <DnsStatusDot status={dnsStatus?.get(row.original.name)} />
            ),
        },
        {
            accessorKey: 'signupEnabled',
            header: 'Registro',
            cell: ({ row }) =>
                row.original.signupEnabled ? (
                    <Badge variant="default">Activado</Badge>
                ) : (
                    <Badge variant="secondary">Desactivado</Badge>
                ),
        },
    ];

    if (canManage) {
        columns.push(
            createRowActionsColumn<Domain>({
                onEdit,
                onDelete,
                rowId: (d) => d.name,
                busyId,
            }),
        );
    }

    return columns;
}
