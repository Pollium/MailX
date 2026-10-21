import { useMemo, useState } from 'react';
import PageBody from '@/shared/components/layout/PageBody';
import { Button, Card, ScrollShadow, Skeleton, Spinner, Switch } from '@heroui/react';
import { ShieldCheck } from 'lucide-react';
import { Modal } from '@/shared/components/overlay/Modal';
import { MailAvatar } from '@/modules/mail/components/MailAvatar';
import { useUsers } from '@/modules/users/hooks/useUsers';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { notify } from '@/shared/services/toast';
import { ApiError } from '@/shared/services/ApiError';
import type { User } from '@/modules/users/contracts/user';

// Cabecera de la página: mantiene el icono y el subtítulo del diseño previo.
const Header = () => (
    <div>
        <h1 className='flex items-center gap-2 text-2xl font-semibold tracking-tight'>
            <ShieldCheck className='h-6 w-6 text-muted-foreground' />
            Administradores
        </h1>
        <p className='mt-1 text-sm text-muted-foreground'>
            Quién tiene administración global y puede gestionarlo todo.
        </p>
    </div>
);

interface AdminRowProps {
    user: User;
    isSelf: boolean;
    checked: boolean;
    pending: boolean;
    busy: boolean;
    onToggle: (user: User, value: boolean) => void;
}

const AdminRow = ({ user, isSelf, checked, pending, busy, onToggle }: AdminRowProps) => (
    <div className='flex items-center gap-3 py-2.5'>
        <MailAvatar address={{ name: null, address: user.email }} className='h-8 w-8' />
        <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium text-foreground'>
                {user.displayedName?.trim() || user.email}
                {isSelf && (
                    <span className='ml-2 text-xs font-normal text-muted-foreground'>(tú)</span>
                )}
            </p>
            {user.displayedName?.trim() && (
                <p className='truncate text-xs text-muted-foreground'>{user.email}</p>
            )}
        </div>
        {busy && <Spinner className='h-4 w-4 text-muted-foreground' />}
        <Switch
            isSelected={checked}
            isDisabled={pending}
            onChange={(value) => onToggle(user, value)}
            aria-label={checked ? 'Quitar administrador' : 'Hacer administrador'}
        >
            <Switch.Content>
                <Switch.Control>
                    <Switch.Thumb />
                </Switch.Control>
            </Switch.Content>
        </Switch>
    </div>
);

const Admins = () => {
    const { list, update } = useUsers();
    const { user: me } = useSession();
    const { refetch: refetchSession } = useAuthActions();

    const [confirmSelf, setConfirmSelf] = useState<User | null>(null);
    const [busyEmail, setBusyEmail] = useState<string | null>(null);

    const sorted = useMemo(
        () => [...(list.data ?? [])].sort((a, b) => a.email.localeCompare(b.email)),
        [list.data],
    );
    const admins = sorted.filter((u) => u.globalAdmin);
    const others = sorted.filter((u) => !u.globalAdmin);

    const setAdmin = async (user: User, value: boolean) => {
        setBusyEmail(user.email);
        try {
            await update.send(user.email, { globalAdmin: value });
            notify.success(
                value
                    ? `${user.email} ahora es administrador.`
                    : `${user.email} ya no es administrador.`,
            );
            // Auto-degradación: el rol de la sesión cambió en el servidor; se recarga
            // para que los guards saquen al usuario del panel de administración.
            if (!value && user.email === me?.email) await refetchSession();
        } catch (err) {
            notify.error(err instanceof ApiError ? err.message : 'No se pudo actualizar.');
        } finally {
            setBusyEmail(null);
        }
    };

    const onToggle = (user: User, value: boolean) => {
        // Auto-degradación: pedir confirmación antes de que uno se quite el admin.
        if (!value && me?.email === user.email) {
            setConfirmSelf(user);
            return;
        }
        void setAdmin(user, value);
    };

    if (list.loading && sorted.length === 0) {
        return (
            <PageBody width='wide'>
                <div className='space-y-6'>
                    <Header />
                    <Card className='space-y-3 p-5'>
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className='h-10 w-full rounded-md' />
                        ))}
                    </Card>
                </div>
            </PageBody>
        );
    }

    if (list.error) {
        return (
            <PageBody width='wide'>
                <div className='space-y-6'>
                    <Header />
                    <div className='rounded-xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive'>
                        {list.error instanceof ApiError
                            ? list.error.message
                            : 'No se pudieron cargar los usuarios.'}
                    </div>
                </div>
            </PageBody>
        );
    }

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <Header />

                <Card className='p-5'>
                    <h2 className='text-sm font-semibold tracking-tight'>
                        Administradores ({admins.length})
                    </h2>
                    <div className='mt-3 divide-y divide-border/60'>
                        {admins.length === 0 ? (
                            <p className='py-2 text-sm text-muted-foreground'>
                                No hay administradores globales.
                            </p>
                        ) : (
                            admins.map((u) => (
                                <AdminRow
                                    key={u.email}
                                    user={u}
                                    isSelf={me?.email === u.email}
                                    checked
                                    pending={update.loading}
                                    busy={busyEmail === u.email}
                                    onToggle={onToggle}
                                />
                            ))
                        )}
                    </div>
                </Card>

                <Card className='p-5'>
                    <h2 className='text-sm font-semibold tracking-tight'>Otros usuarios</h2>
                    <p className='mt-0.5 text-xs text-muted-foreground'>
                        Activa el interruptor para concederles administración global.
                    </p>
                    <ScrollShadow hideScrollBar className='mt-3 max-h-[28rem] divide-y divide-border/60'>
                        {others.length === 0 ? (
                            <p className='py-2 text-sm text-muted-foreground'>
                                Todos los usuarios son administradores.
                            </p>
                        ) : (
                            others.map((u) => (
                                <AdminRow
                                    key={u.email}
                                    user={u}
                                    isSelf={me?.email === u.email}
                                    checked={false}
                                    pending={update.loading}
                                    busy={busyEmail === u.email}
                                    onToggle={onToggle}
                                />
                            ))
                        )}
                    </ScrollShadow>
                </Card>

                <Modal isOpen={confirmSelf !== null} onClose={() => setConfirmSelf(null)} size='sm'>
                    <div className='space-y-4'>
                        <div className='space-y-1'>
                            <h2 className='text-lg font-semibold'>¿Quitarte la administración?</h2>
                            <p className='text-sm text-muted-foreground'>
                                Dejarás de ser administrador global y perderás el acceso al panel
                                de administración inmediatamente. Otro administrador tendría que
                                volver a concedértelo.
                            </p>
                        </div>
                        <div className='flex justify-end gap-2'>
                            <Button variant='ghost' onPress={() => setConfirmSelf(null)}>
                                Cancelar
                            </Button>
                            <Button
                                variant='danger'
                                onPress={() => {
                                    const target = confirmSelf;
                                    setConfirmSelf(null);
                                    if (target) void setAdmin(target, false);
                                }}
                            >
                                Quitarme admin
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </PageBody>
    );
};

export default Admins;
