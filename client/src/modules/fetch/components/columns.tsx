import { AlertCircle, Lock } from 'lucide-react';
import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { Fetch } from '@/modules/fetch/contracts/fetch';

function shortDate(iso: string | null): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
}

export function getFetchColumns(): DataGridColumn<Fetch>[] {
    return [
        {
            id: 'account',
            header: 'Cuenta',
            allowsSorting: true,
            sortValue: (f) => `${f.username}@${f.host}`,
            cell: (f) => (
                <span className='font-medium'>
                    {f.username}@{f.host}:{f.port}
                </span>
            ),
        },
        {
            id: 'userEmail',
            header: 'Buzón local',
            allowsSorting: true,
            sortValue: (f) => f.userEmail,
            cell: (f) => <span className='text-muted-foreground'>{f.userEmail}</span>,
        },
        {
            id: 'protocol',
            header: 'Protocolo',
            cell: (f) => (
                <div className='flex items-center gap-1.5'>
                    <span className='rounded-md bg-muted-surface px-2 py-0.5 text-xs font-medium uppercase'>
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
            id: 'lastCheck',
            header: 'Último chequeo',
            cell: (f) => <span className='text-muted-foreground'>{shortDate(f.lastCheck)}</span>,
        },
        {
            id: 'error',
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
    ];
}
