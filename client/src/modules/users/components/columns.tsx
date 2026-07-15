import { Chip } from '@heroui/react';
import { rowActionsColumn } from '@/shared/components/crud/RowActions';
import { formatBytes } from '@/shared/utils/format';
import type { ColumnDef } from '@/shared/contracts/table';
import type { User } from '@/modules/users/contracts/user';

interface UserColumnsOptions {
    onEdit: (user: User) => void;
    onDelete: (user: User) => void;
    busyId?: string | number | null;
}

export function getUserColumns({ onEdit, onDelete, busyId }: UserColumnsOptions): ColumnDef<User>[] {
    return [
        {
            key: 'email',
            header: 'Email',
            sortable: true,
            sortValue: (u) => u.email,
            cell: (u) => <span className='font-medium'>{u.email}</span>,
        },
        {
            key: 'displayedName',
            header: 'Nombre',
            cell: (u) => <span className='text-muted-foreground'>{u.displayedName ?? '—'}</span>,
        },
        {
            key: 'quota',
            header: 'Cuota',
            cell: (u) => (
                <span className='text-muted-foreground'>
                    {formatBytes(u.quotaBytesUsed, { zeroAs: '∞' })} / {formatBytes(u.quotaBytes, { zeroAs: '∞' })}
                </span>
            ),
        },
        {
            key: 'enabled',
            header: 'Estado',
            cell: (u) => (
                <Chip color={u.enabled ? 'success' : 'default'} size='sm' variant='soft'>
                    {u.enabled ? 'Activo' : 'Inactivo'}
                </Chip>
            ),
        },
        rowActionsColumn<User>({ onEdit, onDelete, rowId: (u) => u.email, busyId }),
    ];
}
