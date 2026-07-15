import { AlertCircle, Lock } from 'lucide-react';
import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import type { ColumnDef } from '@/shared/contracts/table';
import type { Fetch } from '@/modules/fetch/contracts/fetch';

interface FetchColumnsOptions {
    onEdit: (fetch: Fetch) => void;
    onDelete: (fetch: Fetch) => void;
    busyId?: number | null;
    canManage: boolean;
}

function shortDate(iso: string | null): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
}

export function getFetchColumns({ onEdit, onDelete, busyId, canManage }: FetchColumnsOptions): ColumnDef<Fetch>[] {
    return [
        {
            key: 'account',
            header: 'Cuenta',
            sortable: true,
            sortValue: (f) => `${f.username}@${f.host}`,
            cell: (f) => (
                <span className='font-medium'>
                    {f.username}@{f.host}:{f.port}
                </span>
            ),
        },
        {
            key: 'userEmail',
            header: 'Buzón local',
            sortable: true,
            sortValue: (f) => f.userEmail,
            cell: (f) => <span className='text-muted-foreground'>{f.userEmail}</span>,
        },
        {
            key: 'protocol',
            header: 'Protocolo',
            cell: (f) => (
                <div className='flex items-center gap-1.5'>
                    <span className='rounded-md bg-muted px-2 py-0.5 text-xs font-medium uppercase'>
                        {f.protocol}
                    </span>
                    {f.tls && (
                        <span className='inline-flex items-center text-muted-foreground' title='TLS activo'>
                            <Lock className='size-3.5' />
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'lastCheck',
            header: 'Último chequeo',
            cell: (f) => <span className='text-muted-foreground'>{shortDate(f.lastCheck)}</span>,
        },
        {
            key: 'error',
            header: 'Estado',
            cell: (f) =>
                f.error ? (
                    <span className='inline-flex items-center gap-1 text-destructive' title={f.error}>
                        <AlertCircle className='size-3.5 shrink-0' />
                        <span className='max-w-[16rem] truncate'>{f.error}</span>
                    </span>
                ) : (
                    <span className='text-muted-foreground'>OK</span>
                ),
        },
        ...(canManage
            ? [rowActionsColumn<Fetch>({ onEdit, onDelete, rowId: (f) => f.id, busyId })]
            : []),
    ];
}
