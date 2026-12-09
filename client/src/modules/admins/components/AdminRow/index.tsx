import Face from '@/shared/components/ui/Face';
import { User } from '@/modules/users/contracts/user';
import { localPart } from '@/shared/utils/account';
import { Switch } from '@heroui/react';

interface AdminRowProps{
    user: User;
    isSelf: boolean;
    isBusy: boolean;
    onChange: (isAdmin: boolean) => void;
}

const AdminRow = ({ user, isSelf, isBusy, onChange }: AdminRowProps) => (
    <div className='flex h-10 items-center gap-3 border-b border-line/60 px-3 sm:px-4'>
        <Face name={user.displayedName ?? localPart(user.email)} />
        <span className='min-w-0 shrink-0 truncate text-sm sm:max-w-64'>{user.displayedName ?? localPart(user.email)}</span>
        <span className='hidden min-w-0 truncate text-sm text-muted md:inline'>{user.email}</span>
        {isSelf ? <span className='text-xs text-faint'>Tú</span> : null}
        <Switch
            isSelected={user.globalAdmin}
            isDisabled={isBusy}
            onChange={onChange}
            aria-label={user.globalAdmin ? `Quitar la administración a ${user.email}` : `Hacer administrador a ${user.email}`}
            className='ms-auto'
        >
            <Switch.Control>
                <Switch.Thumb />
            </Switch.Control>
        </Switch>
    </div>
);

export default AdminRow;
