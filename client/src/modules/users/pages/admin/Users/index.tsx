import { Button } from '@heroui/react';
import { Plus, Users as UsersIcon } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import RowActions from '@/shared/components/crud/RowActions';
import PageBody from '@/shared/components/layout/PageBody';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useUsers } from '@/modules/users/hooks/useUsers';
import { getUserColumns } from '@/modules/users/components/columns';
import { UserFormDialog } from '@/modules/users/components/UserFormDialog';
import type { User } from '@/modules/users/contracts/user';

const Users = () => {
    const { list, create, update, remove } = useUsers();

    const state = useCrudListState<User>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (u) => u.email,
        deletedMessage: (u) => `Usuario ${u.email} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el usuario.',
    });

    const columns = getUserColumns();

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <PageHeader
                    title='Usuarios'
                    description='Gestiona las cuentas de correo de Mailu.'
                    action={<PageHeaderAction icon={Plus} label='Nuevo usuario' onClick={state.openCreate} />}
                />

                <ResourceListState
                    label='Usuarios'
                    loading={list.loading}
                    error={list.error}
                    data={list.data}
                    columns={columns}
                    getRowId={(u) => u.email}
                    renderActions={(u) => <RowActions onEdit={() => state.openEdit(u)} onDelete={() => state.setToDelete(u)} isBusy={state.busyId === u.email} />}
                    searchPlaceholder='Buscar usuarios…'
                    errorFallback='No se pudieron cargar los usuarios.'
                    emptyState={
                        <EmptyState
                            icon={UsersIcon}
                            title='No hay usuarios todavía'
                            description='Crea la primera cuenta de correo para este servidor.'
                            action={
                                <Button onPress={state.openCreate}>
                                    <Plus className='size-4' />
                                    Nuevo usuario
                                </Button>
                            }
                        />
                    }
                />

                <UserFormDialog
                    open={state.formOpen}
                    onOpenChange={state.setFormOpen}
                    user={state.editing}
                    onCreate={(input) => create.send(input)}
                    onUpdate={(email, input) => update.send(email, input)}
                />

                <ConfirmDeleteDialog
                    item={state.toDelete}
                    onOpenChange={(open) => !open && state.setToDelete(null)}
                    onConfirm={state.confirmDelete}
                    pending={state.deletePending}
                    title='¿Borrar usuario?'
                    describe={(u) => (
                        <>
                            Se eliminará la cuenta de <strong>{u.email}</strong> de forma permanente.
                            Esta acción no se puede deshacer.
                        </>
                    )}
                />
            </div>
        </PageBody>
    );
};

export default Users;
