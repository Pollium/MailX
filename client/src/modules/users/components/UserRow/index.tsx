import Face from '@/shared/components/ui/Face';
import Pill from '@/shared/components/ui/Pill';
import Row from '@/shared/components/ui/Row';
import RowMenu, { RowAction } from '@/shared/components/ui/RowMenu';
import { User } from '@/modules/users/contracts/user';
import { localPart } from '@/shared/utils/account';
import { formatBytes } from '@/shared/utils/format';
import { Pencil, Trash2 } from 'lucide-react';

interface UserRowProps{
    user: User;
    isOpen: boolean;
    onOpen: () => void;
    onEdit: () => void;
    onRemove: () => void;
}

const ACTIONS: RowAction[] = [
    { id: 'edit', label: 'Editar', icon: Pencil },
    { id: 'remove', label: 'Borrar', icon: Trash2, isDanger: true }
];

const UserRow = ({ user, isOpen, onOpen, onEdit, onRemove }: UserRowProps) => (
    <div className={isOpen ? 'bg-pressed' : ''}>
        <Row label={user.email} onOpen={onOpen} menu={<RowMenu label={`Acciones de ${user.email}`} actions={ACTIONS} onAction={(id) => (id === 'edit' ? onEdit() : onRemove())} />}>
            <Face name={user.displayedName ?? localPart(user.email)} />
            <span className='min-w-0 shrink-0 truncate text-sm text-foreground sm:max-w-64'>{user.displayedName ?? localPart(user.email)}</span>
            <span className='hidden min-w-0 truncate text-sm text-muted md:inline'>{user.email}</span>
            <span className='ms-auto flex shrink-0 items-center gap-2.5'>
                <span className='hidden items-center gap-1.5 sm:flex'>
                    {user.globalAdmin ? <Pill>Administrador</Pill> : null}
                    {user.enabled ? null : <Pill>Desactivado</Pill>}
                    {user.replyEnabled ? <Pill>Fuera de la oficina</Pill> : null}
                </span>
                <span className='w-28 text-end text-xs tabular-nums text-muted'>{formatBytes(user.quotaBytesUsed)}{user.quotaBytes > 0 ? ` de ${formatBytes(user.quotaBytes)}` : ''}</span>
            </span>
        </Row>
    </div>
);

export default UserRow;
