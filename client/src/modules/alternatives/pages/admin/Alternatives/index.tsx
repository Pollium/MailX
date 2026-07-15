import { useMemo } from 'react';
import { Button } from '@heroui/react';
import { Network, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useAlternatives } from '@/modules/alternatives/hooks/useAlternatives';
import { getAlternativeColumns } from '@/modules/alternatives/components/columns';
import { AlternativeFormDialog } from '@/modules/alternatives/components/AlternativeFormDialog';
import type { Alternative } from '@/modules/alternatives/contracts/alternative';

const Alternatives = () => {
    const { list, create, update, remove } = useAlternatives();

    const state = useCrudListState<Alternative>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (a) => a.name,
        deletedMessage: (a) => `Alternativo ${a.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el alternativo.',
    });

    const columns = useMemo(
        () => getAlternativeColumns({ onEdit: state.openEdit, onDelete: state.setToDelete, busyId: state.busyId }),
        [state.openEdit, state.setToDelete, state.busyId],
    );

    return (
        <div className='space-y-6'>
            <PageHeader
                title='Alternativos'
                description='Dominios alternativos que apuntan a un dominio primario.'
                action={<PageHeaderAction icon={Plus} label='Nueva alternativa' onClick={state.openCreate} />}
            />

            <ResourceListState
                loading={list.loading}
                error={list.error}
                data={list.data}
                columns={columns}
                getRowKey={(a) => a.name}
                searchPlaceholder='Buscar alternativos…'
                errorFallback='No se pudieron cargar los alternativos.'
                emptyState={
                    <EmptyState
                        icon={Network}
                        title='No hay alternativos todavía'
                        description='Añade un dominio alternativo que apunte a un dominio primario.'
                        action={
                            <Button onPress={state.openCreate}>
                                <Plus className='size-4' />
                                Nueva alternativa
                            </Button>
                        }
                    />
                }
            />

            <AlternativeFormDialog
                open={state.formOpen}
                onOpenChange={state.setFormOpen}
                alternative={state.editing}
                onCreate={(input) => create.send(input)}
                onUpdate={(id, input) => update.send(id, input)}
            />

            <ConfirmDeleteDialog
                item={state.toDelete}
                onOpenChange={(open) => !open && state.setToDelete(null)}
                onConfirm={state.confirmDelete}
                pending={state.deletePending}
                title='¿Borrar alternativo?'
                describe={(alternative) => (
                    <>
                        Se eliminará el alternativo <strong>{alternative.name}</strong> de forma permanente.
                        Esta acción no se puede deshacer.
                    </>
                )}
            />
        </div>
    );
};

export default Alternatives;
