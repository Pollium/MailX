import { useMemo } from 'react';
import { Button } from '@heroui/react';
import { Globe, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import RowActions from '@/shared/components/crud/RowActions';
import PageBody from '@/shared/components/layout/PageBody';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useDomains, useDomainsDnsSummary } from '@/modules/domains/hooks/useDomains';
import { getDomainColumns } from '@/modules/domains/components/columns';
import { DomainFormDialog } from '@/modules/domains/components/DomainFormDialog';
import type { Domain, DnsCheckStatus } from '@/modules/domains/contracts/domain';

const Domains = () => {
    const { list, create, update, remove } = useDomains();
    const dnsSummary = useDomainsDnsSummary();

    const dnsStatus = useMemo(
        () =>
            new Map<string, DnsCheckStatus>(
                (dnsSummary.data ?? []).map((d) => [d.name, d.status]),
            ),
        [dnsSummary.data],
    );

    const state = useCrudListState<Domain>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (d) => d.name,
        deletedMessage: (d) => `Dominio ${d.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el dominio.',
    });

    const columns = getDomainColumns({ dnsStatus });

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <PageHeader
                    title='Dominios'
                    description='Gestiona los dominios de correo de Mailu.'
                    action={<PageHeaderAction icon={Plus} label='Nuevo dominio' onClick={state.openCreate} />}
                />

                <ResourceListState
                    label='Dominios'
                    loading={list.loading}
                    error={list.error}
                    data={list.data}
                    columns={columns}
                    getRowId={(d) => d.name}
                    renderActions={(d) => <RowActions onEdit={() => state.openEdit(d)} onDelete={() => state.setToDelete(d)} isBusy={state.busyId === d.name} />}
                    searchPlaceholder='Buscar dominios…'
                    errorFallback='No se pudieron cargar los dominios.'
                    emptyState={
                        <EmptyState
                            icon={Globe}
                            title='No hay dominios todavía'
                            description='Crea tu primer dominio para empezar a gestionar el correo.'
                            action={
                                <Button onPress={state.openCreate}>
                                    <Plus className='size-4' />
                                    Nuevo dominio
                                </Button>
                            }
                        />
                    }
                />

                <DomainFormDialog
                    open={state.formOpen}
                    onOpenChange={state.setFormOpen}
                    domain={state.editing}
                    onCreate={(input) => create.send(input)}
                    onUpdate={(id, input) => update.send(id, input)}
                />

                <ConfirmDeleteDialog
                    item={state.toDelete}
                    onOpenChange={(open) => !open && state.setToDelete(null)}
                    onConfirm={state.confirmDelete}
                    pending={state.deletePending}
                    title='¿Borrar dominio?'
                    describe={(d) => (
                        <>
                            Se eliminará el dominio <strong>{d.name}</strong> de forma permanente.
                            Esta acción no se puede deshacer.
                        </>
                    )}
                />
            </div>
        </PageBody>
    );
};

export default Domains;
