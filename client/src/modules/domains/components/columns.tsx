import { Chip } from '@heroui/react';
import { Link } from 'react-router-dom';
import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import { DnsStatusDot } from '@/modules/domains/components/DnsStatusBadge';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Domain, DnsCheckStatus } from '@/modules/domains/contracts/domain';

interface DomainColumnsOptions {
    onEdit: (domain: Domain) => void;
    onDelete: (domain: Domain) => void;
    busyId?: string | number | null;
    dnsStatus?: Map<string, DnsCheckStatus>;
}

const formatLimit = (value: number): string => (value < 0 ? '∞' : String(value));

export function getDomainColumns({
    onEdit,
    onDelete,
    busyId,
    dnsStatus,
}: DomainColumnsOptions): ColumnDef<Domain>[] {
    return [
        {
            key: 'name',
            header: 'Dominio',
            sortable: true,
            sortValue: (d) => d.name,
            cell: (d) => (
                <Link
                    to={`/domains/${encodeURIComponent(d.name)}`}
                    className='font-medium hover:underline'
                >
                    {d.name}
                </Link>
            ),
        },
        {
            key: 'comment',
            header: 'Comentario',
            cell: (d) => <span className='text-muted-foreground'>{d.comment ?? '—'}</span>,
        },
        {
            key: 'maxUsers',
            header: 'Usuarios',
            cell: (d) => formatLimit(d.maxUsers),
        },
        {
            key: 'maxAliases',
            header: 'Alias',
            cell: (d) => formatLimit(d.maxAliases),
        },
        {
            key: 'dns',
            header: 'DNS',
            cell: (d) => <DnsStatusDot status={dnsStatus?.get(d.name)} />,
        },
        {
            key: 'signupEnabled',
            header: 'Registro',
            cell: (d) =>
                d.signupEnabled ? (
                    <Chip color='success' variant='soft'>
                        Activado
                    </Chip>
                ) : (
                    <Chip variant='soft'>Desactivado</Chip>
                ),
        },
        rowActionsColumn<Domain>({ onEdit, onDelete, rowId: (d) => d.name, busyId }),
    ];
}
