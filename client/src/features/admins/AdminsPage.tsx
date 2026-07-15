import * as React from 'react';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { User } from '@/shared';

import { apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/auth/auth-context';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { MailAvatar } from '@/features/mail/MailAvatar';
import { useUsers, useUpdateUser } from '@/features/users/api';

export function AdminsPage() {
    const { user: me } = useAuth();
    const users = useUsers();
    const updateUser = useUpdateUser();

    const [confirmSelf, setConfirmSelf] = React.useState<User | null>(null);

    const sorted = React.useMemo(
        () => [...(users.data ?? [])].sort((a, b) => a.email.localeCompare(b.email)),
        [users.data],
    );
    const admins = sorted.filter((u) => u.globalAdmin);
    const others = sorted.filter((u) => !u.globalAdmin);

    const setAdmin = async (u: User, value: boolean) => {
        try {
            await updateUser.mutateAsync({
                id: u.email,
                input: { globalAdmin: value },
            });
            toast.success(
                value
                    ? `${u.email} ahora es administrador.`
                    : `${u.email} ya no es administrador.`,
            );
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo actualizar.'));
        }
    };

    const onToggle = (u: User, value: boolean) => {
        if (!value && me?.email === u.email) {
            setConfirmSelf(u);
            return;
        }
        void setAdmin(u, value);
    };

    const busyEmail = updateUser.isPending
        ? (updateUser.variables?.id ?? null)
        : null;

    if (users.isLoading) {
        return (
            <div className="space-y-6">
                <PageHeader />
                <Card className="space-y-3 p-5">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Skeleton key={i} className="h-10 w-full" />
                    ))}
                </Card>
            </div>
        );
    }

    if (users.isError) {
        return (
            <div className="space-y-6">
                <PageHeader />
                <div className="rounded-xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive">
                    {apiErrorMessage(users.error, 'No se pudieron cargar los usuarios.')}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageHeader />

            <Card className="p-5">
                <h2 className="text-sm font-semibold tracking-tight">
                    Administradores ({admins.length})
                </h2>
                <div className="mt-3 divide-y divide-border/60">
                    {admins.length === 0 ? (
                        <p className="py-2 text-sm text-muted-foreground">
                            No hay administradores globales.
                        </p>
                    ) : (
                        admins.map((u) => (
                            <AdminRow
                                key={u.email}
                                user={u}
                                isSelf={me?.email === u.email}
                                checked
                                pending={updateUser.isPending}
                                busy={busyEmail === u.email}
                                onToggle={onToggle}
                            />
                        ))
                    )}
                </div>
            </Card>

            <Card className="p-5">
                <h2 className="text-sm font-semibold tracking-tight">Otros usuarios</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                    Activa el interruptor para concederles administración global.
                </p>
                <div className="mt-3 max-h-[28rem] divide-y divide-border/60 overflow-y-auto scrollbar-thin">
                    {others.length === 0 ? (
                        <p className="py-2 text-sm text-muted-foreground">
                            Todos los usuarios son administradores.
                        </p>
                    ) : (
                        others.map((u) => (
                            <AdminRow
                                key={u.email}
                                user={u}
                                isSelf={me?.email === u.email}
                                checked={false}
                                pending={updateUser.isPending}
                                busy={busyEmail === u.email}
                                onToggle={onToggle}
                            />
                        ))
                    )}
                </div>
            </Card>

            <AlertDialog
                open={confirmSelf !== null}
                onOpenChange={(open) => !open && setConfirmSelf(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Quitarte la administración?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Dejarás de ser administrador global y perderás el acceso al panel
                            de administración inmediatamente. Otro administrador tendría que
                            volver a concedértelo.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                const target = confirmSelf;
                                setConfirmSelf(null);
                                if (target) void setAdmin(target, false);
                            }}
                        >
                            Quitarme admin
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

function PageHeader() {
    return (
        <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                <ShieldCheck className="h-6 w-6 text-muted-foreground" />
                Administradores
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
                Quién tiene administración global y puede gestionarlo todo.
            </p>
        </div>
    );
}

function AdminRow({
    user,
    isSelf,
    checked,
    pending,
    busy,
    onToggle,
}: {
    user: User;
    isSelf: boolean;
    checked: boolean;
    pending: boolean;
    busy: boolean;
    onToggle: (u: User, value: boolean) => void;
}) {
    return (
        <div className="flex items-center gap-3 py-2.5">
            <MailAvatar address={{ name: null, address: user.email }} className="h-8 w-8" />
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                    {user.displayedName?.trim() || user.email}
                    {isSelf && (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                            (tú)
                        </span>
                    )}
                </p>
                {user.displayedName?.trim() && (
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                )}
            </div>
            {busy && (
                <Spinner className="h-4 w-4 text-muted-foreground" />
            )}
            <Switch
                checked={checked}
                disabled={pending}
                onCheckedChange={(value) => onToggle(user, value)}
                aria-label={checked ? 'Quitar administrador' : 'Hacer administrador'}
            />
        </div>
    );
}
