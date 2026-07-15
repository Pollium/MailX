import * as React from 'react';
import { Plus, Users } from 'lucide-react';
import type { User } from '@/shared';

import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import { useDeleteUser, useUsers } from '@/features/users/api';
import { getUserColumns } from '@/features/users/columns';
import { UserFormDialog } from '@/features/users/UserFormDialog';

export function UsersPage() {
    const { data: users, isLoading, isError, error } = useUsers();
    const deleteMutation = useDeleteUser();

    const list = useCrudListState<User>({
        deleteMutation,
        getId: (u) => u.email,
        deletedMessage: (u) => `Usuario ${u.email} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el usuario.',
    });

    const columns = React.useMemo(
        () =>
            getUserColumns({
                onEdit: list.openEdit,
                onDelete: list.setToDelete,
                busyId: list.busyId,
            }),
        [list.busyId, list.openEdit, list.setToDelete],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Usuarios"
                description="Gestiona las cuentas de correo de Mailu."
                action={
                    <PageHeaderAction
                        icon={Plus}
                        label="Nuevo usuario"
                        onClick={list.openCreate}
                    />
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={users}
                columns={columns}
                searchPlaceholder="Buscar usuarios…"
                errorFallback="No se pudieron cargar los usuarios."
                emptyState={
                    <EmptyState
                        icon={Users}
                        title="No hay usuarios todavía"
                        description="Crea la primera cuenta de correo para este servidor."
                        action={
                            <Button onClick={list.openCreate}>
                                <Plus className="h-4 w-4" />
                                Nuevo usuario
                            </Button>
                        }
                    />
                }
            />

            <UserFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
                user={list.editing}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar usuario?"
                describeBold={(u) => u.email}
            />
        </div>
    );
}
