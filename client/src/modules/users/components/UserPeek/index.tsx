import Face from '@/shared/components/ui/Face';
import Meter from '@/shared/components/ui/Meter';
import Pill from '@/shared/components/ui/Pill';
import Peek from '@/shared/components/ui/Peek';
import Property from '@/shared/components/ui/Property';
import Status from '@/shared/components/ui/Status';
import Tool from '@/shared/components/ui/Tool';
import { User } from '@/modules/users/contracts/user';
import { localPart } from '@/shared/utils/account';
import { formatBytes } from '@/shared/utils/format';
import { Pencil } from 'lucide-react';

interface UserPeekProps{
    user: User;
    onEdit: () => void;
    onClose: () => void;
}

const None = ({ children = 'No' }: { children?: string }) => <span className='text-faint'>{children}</span>;

const replyOf = (user: User): string => {
    if(user.replyEnddate !== null) return `Hasta el ${user.replyEnddate}`;
    if(user.replyStartdate !== null) return `Desde el ${user.replyStartdate}`;

    return 'Activa';
};

const UserPeek = ({ user, onEdit, onClose }: UserPeekProps) => {
    const name = user.displayedName ?? localPart(user.email);

    return (
        <Peek
            label={user.email}
            title={<><Face name={name} size={18} /><span className='truncate'>{name}</span></>}
            actions={<Tool icon={Pencil} label='Editar' onPress={onEdit} />}
            onClose={onClose}
        >
            <div className='flex flex-col gap-0.5'>
                <span className='text-lg font-semibold tracking-tight'>{name}</span>
                <span className='text-xs text-muted'>{user.email}</span>
                {user.comment === null || user.comment === '' ? null : <p className='pt-2 text-sm text-foreground/85'>{user.comment}</p>}
            </div>
            <div className='flex flex-col gap-0.5'>
                <Property label='Estado'><Status tone={user.enabled ? 'success' : 'neutral'} label={user.enabled ? 'Activo' : 'Desactivado'} /></Property>
                <Property label='Rol'>{user.globalAdmin ? 'Administrador global' : 'Usuario'}</Property>
                <Property label='Almacenamiento'>
                    <span className='flex w-full flex-col gap-1.5'>
                        <span className='tabular-nums'>{formatBytes(user.quotaBytesUsed)} de {formatBytes(user.quotaBytes, { zeroAs: 'sin límite' })}</span>
                        {user.quotaBytes > 0 ? <Meter used={user.quotaBytesUsed} total={user.quotaBytes} label='Almacenamiento usado' /> : null}
                    </span>
                </Property>
                <Property label='Acceso'>
                    {user.enableImap ? <Pill>IMAP</Pill> : null}
                    {user.enablePop ? <Pill>POP3</Pill> : null}
                    {!user.enableImap && !user.enablePop ? <None>Solo webmail</None> : null}
                </Property>
                <Property label='Reenvío'>{user.forwardEnabled ? user.forwardDestination.join(', ') : <None />}</Property>
                <Property label='Respuesta automática'>{user.replyEnabled ? replyOf(user) : <None />}</Property>
                <Property label='Antispam'>{user.spamEnabled ? `Umbral ${user.spamThreshold}` : <None>Desactivado</None>}</Property>
                {user.changePwNextLogin ? <Property label='Contraseña'>Debe cambiarla al entrar</Property> : null}
            </div>
        </Peek>
    );
};

export default UserPeek;
