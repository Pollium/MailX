import { Button } from '@heroui/react';
import { Network, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import RowActions from '@/shared/components/crud/RowActions';
import PageBody from '@/shared/components/layout/PageBody';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { useSession } from '@/shared/hooks/routing/useSession';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useAlternatives } from '@/modules/alternatives/hooks/useAlternatives';
import { getAlternativeColumns } from '@/modules/alternatives/components/columns';
import { AlternativeFormDialog } from '@/modules/alternatives/components/AlternativeFormDialog';
import type { Alternative } from '@/modules/alternatives/contracts/alternative';

const Alternatives = () => {
    const { list, create, remove } = useAlternatives();
    const { isGlobalAdmin } = useSession();
    // Alternativos: create + delete (sin edit; el backend no expone update).

    const state = useCrudListState<Alternative>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (a) => a.name,
        deletedMessage: (a) => `Alternativo ${a.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el alternativo.',
    });

    const columns = getAlternativeColumns();

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <PageHeader
                    title='Alternativos'
                    description='Dominios alternativos que apuntan a un dominio primario.'
                    action={isGlobalAdmin ? <PageHeaderAction icon={Plus} label='Nueva alternativa' onClick={state.openCreate} /> : undefined}
                />

                <ResourceListState
                    label='Alternativos'
                    loading={list.loading}
                    error={list.error}
                    data={list.data}
                    columns={columns}
                    getRowId={(a) => a.name}
                    renderActions={isGlobalAdmin ? (a) => <RowActions onDelete={() => state.setToDelete(a)} isBusy={state.busyId === a.name} /> : undefined}
                    searchPlaceholder='Buscar alternativos…'
                    errorFallback='No se pudieron cargar los alternativos.'
                    emptyState={
                        <EmptyState
                            icon={Network}
                            title='No hay alternativos todavía'
                            description='Añade un dominio alternativo que apunte a un dominio primario.'
                            action={
                                isGlobalAdmin ? (
                                    <Button onPress={state.openCreate}>
                                        <Plus className='size-4' />
                                        Nueva alternativa
                                    </Button>
                                ) : undefined
                            }
                        />
                    }
                />

                <AlternativeFormDialog
                    open={state.formOpen}
                    onOpenChange={state.setFormOpen}
                    onCreate={(input) => create.send(input)}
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
        </PageBody>
    );
};

export default Alternatives;
