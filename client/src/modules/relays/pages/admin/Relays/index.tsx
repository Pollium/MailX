import { Button } from '@heroui/react';
import { Server, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import RowActions from '@/shared/components/crud/RowActions';
import PageBody from '@/shared/components/layout/PageBody';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { useSession } from '@/shared/hooks/routing/useSession';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useRelays } from '@/modules/relays/hooks/useRelays';
import { getRelayColumns } from '@/modules/relays/components/columns';
import { RelayFormDialog } from '@/modules/relays/components/RelayFormDialog';
import type { Relay } from '@/modules/relays/contracts/relay';

const Relays = () => {
    const { list, create, update, remove } = useRelays();
    const { isGlobalAdmin } = useSession();

    const state = useCrudListState<Relay>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (r) => r.name,
        deletedMessage: (r) => `Relay ${r.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el relay.',
    });

    const columns = getRelayColumns();

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <PageHeader
                    title='Relays'
                    description='Gestiona los relays de correo de Mailu.'
                    action={isGlobalAdmin ? <PageHeaderAction icon={Plus} label='Nuevo relay' onClick={state.openCreate} /> : undefined}
                />

                <ResourceListState
                    label='Relays'
                    loading={list.loading}
                    error={list.error}
                    data={list.data}
                    columns={columns}
                    getRowId={(r) => r.name}
                    renderActions={isGlobalAdmin ? (r) => <RowActions onEdit={() => state.openEdit(r)} onDelete={() => state.setToDelete(r)} isBusy={state.busyId === r.name} /> : undefined}
                    searchPlaceholder='Buscar relays…'
                    errorFallback='No se pudieron cargar los relays.'
                    emptyState={
                        <EmptyState
                            icon={Server}
                            title='No hay relays todavía'
                            description='Configura un relay para enrutar el correo saliente de un dominio.'
                            action={
                                isGlobalAdmin ? (
                                    <Button onPress={state.openCreate}>
                                        <Plus className='size-4' />
                                        Nuevo relay
                                    </Button>
                                ) : undefined
                            }
                        />
                    }
                />

                <RelayFormDialog
                    open={state.formOpen}
                    onOpenChange={state.setFormOpen}
                    relay={state.editing}
                    onCreate={(input) => create.send(input)}
                    onUpdate={(id, input) => update.send(id, input)}
                />

                <ConfirmDeleteDialog
                    item={state.toDelete}
                    onOpenChange={(open) => !open && state.setToDelete(null)}
                    onConfirm={state.confirmDelete}
                    pending={state.deletePending}
                    title='¿Borrar relay?'
                    describe={(relay) => (
                        <>
                            Se eliminará el relay <strong>{relay.name}</strong> de forma permanente.
                            Esta acción no se puede deshacer.
                        </>
                    )}
                />
            </div>
        </PageBody>
    );
};

export default Relays;
