import { useMemo } from 'react';
import { Button } from '@heroui/react';
import { Download, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { useSession } from '@/shared/hooks/routing/useSession';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useFetches } from '@/modules/fetch/hooks/useFetches';
import { getFetchColumns } from '@/modules/fetch/components/columns';
import { FetchFormDialog } from '@/modules/fetch/components/FetchFormDialog';
import type { Fetch } from '@/modules/fetch/contracts/fetch';

const FetchPage = () => {
    const { list, create, update, remove } = useFetches();
    const { isGlobalAdmin } = useSession();

    const state = useCrudListState<Fetch, number>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (f) => f.id,
        deletedMessage: () => 'Cuenta externa borrada.',
        deleteErrorFallback: 'No se pudo borrar la cuenta externa.',
    });

    const columns = useMemo(
        () => getFetchColumns({ onEdit: state.openEdit, onDelete: state.setToDelete, busyId: state.busyId, canManage: isGlobalAdmin }),
        [state.openEdit, state.setToDelete, state.busyId, isGlobalAdmin],
    );

    return (
        <div className='space-y-6'>
            <PageHeader
                title='Cuentas externas'
                description='Descarga correo de cuentas POP3/IMAP remotas a buzones de Mailu.'
                action={isGlobalAdmin ? <PageHeaderAction icon={Plus} label='Nueva cuenta' onClick={state.openCreate} /> : undefined}
            />

            <ResourceListState
                loading={list.loading}
                error={list.error}
                data={list.data}
                columns={columns}
                getRowKey={(f) => f.id}
                searchPlaceholder='Buscar cuentas…'
                errorFallback='No se pudieron cargar las cuentas externas.'
                emptyState={
                    <EmptyState
                        icon={Download}
                        title='Sin cuentas externas'
                        description='Configura una cuenta remota para traer su correo a tu buzón de Mailu automáticamente.'
                        action={
                            isGlobalAdmin ? (
                                <Button onPress={state.openCreate}>
                                    <Plus className='size-4' />
                                    Nueva cuenta
                                </Button>
                            ) : undefined
                        }
                    />
                }
            />

            <FetchFormDialog
                open={state.formOpen}
                onOpenChange={state.setFormOpen}
                fetch={state.editing}
                onCreate={(input) => create.send(input)}
                onUpdate={(id, input) => update.send(id, input)}
            />

            <ConfirmDeleteDialog
                item={state.toDelete}
                onOpenChange={(open) => !open && state.setToDelete(null)}
                onConfirm={state.confirmDelete}
                pending={state.deletePending}
                title='¿Borrar cuenta externa?'
                describe={(fetch) => (
                    <>
                        Se eliminará la cuenta{' '}
                        <strong>
                            {fetch.username}@{fetch.host}
                        </strong>{' '}
                        de forma permanente. Esta acción no se puede deshacer.
                    </>
                )}
            />
        </div>
    );
};

export default FetchPage;
