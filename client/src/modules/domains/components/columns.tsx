import { Chip } from '@heroui/react';
import { Link } from 'react-router-dom';
import { DnsStatusDot } from '@/modules/domains/components/DnsStatusBadge';
import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { Domain, DnsCheckStatus } from '@/modules/domains/contracts/domain';

const formatLimit = (value: number): string => (value < 0 ? '∞' : String(value));

interface DomainColumnsOptions{
    dnsStatus: Map<string, DnsCheckStatus>;
}

export function getDomainColumns({ dnsStatus }: DomainColumnsOptions): DataGridColumn<Domain>[] {
    return [
        {
            id: 'name',
            header: 'Dominio',
            allowsSorting: true,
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
            id: 'comment',
            header: 'Comentario',
            cell: (d) => <span className='text-muted-foreground'>{d.comment ?? '—'}</span>,
        },
        {
            id: 'maxUsers',
            header: 'Usuarios',
            cell: (d) => formatLimit(d.maxUsers),
        },
        {
            id: 'maxAliases',
            header: 'Alias',
            cell: (d) => formatLimit(d.maxAliases),
        },
        {
            id: 'dns',
            header: 'DNS',
            cell: (d) => <DnsStatusDot status={dnsStatus.get(d.name)} />,
        },
        {
            id: 'signupEnabled',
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
    ];
}
