import { Chip } from '@heroui/react';
import { formatBytes } from '@/shared/utils/format';
import type { DataGridColumn } from '@/shared/utils/dataGrid';
import type { User } from '@/modules/users/contracts/user';

export function getUserColumns(): DataGridColumn<User>[] {
    return [
        {
            id: 'email',
            header: 'Email',
            allowsSorting: true,
            sortValue: (u) => u.email,
            cell: (u) => <span className='font-medium'>{u.email}</span>,
        },
        {
            id: 'displayedName',
            header: 'Nombre',
            cell: (u) => <span className='text-muted-foreground'>{u.displayedName ?? '—'}</span>,
        },
        {
            id: 'quota',
            header: 'Cuota',
            cell: (u) => (
                <span className='text-muted-foreground'>
                    {formatBytes(u.quotaBytesUsed, { zeroAs: '∞' })} / {formatBytes(u.quotaBytes, { zeroAs: '∞' })}
                </span>
            ),
        },
        {
            id: 'enabled',
            header: 'Estado',
            cell: (u) => (
                <Chip color={u.enabled ? 'success' : 'default'} size='sm' variant='soft'>
                    {u.enabled ? 'Activo' : 'Inactivo'}
                </Chip>
            ),
        },
    ];
}
