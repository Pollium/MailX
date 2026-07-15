import { useMemo } from 'react';
import { Button } from '@heroui/react';
import { AtSign, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useAliases } from '@/modules/aliases/hooks/useAliases';
import { getAliasColumns } from '@/modules/aliases/components/columns';
import { AliasFormDialog } from '@/modules/aliases/components/AliasFormDialog';
import type { Alias } from '@/modules/aliases/contracts/alias';

const Aliases = () => {
    const { list, create, update, remove } = useAliases();

    const state = useCrudListState<Alias>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (a) => a.email,
        deletedMessage: (a) => `Alias ${a.email} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el alias.',
    });

    const columns = useMemo(
        () => getAliasColumns({ onEdit: state.openEdit, onDelete: state.setToDelete, busyId: state.busyId }),
        [state.openEdit, state.setToDelete, state.busyId],
    );

    return (
        <div className='space-y-6'>
            <PageHeader
                title='Alias'
                description='Gestiona los alias de correo de Mailu.'
                action={<PageHeaderAction icon={Plus} label='Nuevo alias' onClick={state.openCreate} />}
            />

            <ResourceListState
                loading={list.loading}
                error={list.error}
                data={list.data}
                columns={columns}
                getRowKey={(a) => a.email}
                searchPlaceholder='Buscar alias…'
                errorFallback='No se pudieron cargar los alias.'
                emptyState={
                    <EmptyState
                        icon={AtSign}
                        title='No hay alias todavía'
                        description='Crea un alias para redirigir correo a una o varias direcciones.'
                        action={
                            <Button onPress={state.openCreate}>
                                <Plus className='size-4' />
                                Nuevo alias
                            </Button>
                        }
                    />
                }
            />

            <AliasFormDialog
                open={state.formOpen}
                onOpenChange={state.setFormOpen}
                alias={state.editing}
                onCreate={(input) => create.send(input)}
                onUpdate={(id, input) => update.send(id, input)}
            />

            <ConfirmDeleteDialog
                item={state.toDelete}
                onOpenChange={(open) => !open && state.setToDelete(null)}
                onConfirm={state.confirmDelete}
                pending={state.deletePending}
                title='¿Borrar alias?'
                describe={(alias) => (
                    <>
                        Se eliminará el alias <strong>{alias.email}</strong> de forma permanente.
                        Esta acción no se puede deshacer.
                    </>
                )}
            />
        </div>
    );
};

export default Aliases;
