import { Button } from '@heroui/react';
import { KeyRound, Plus } from 'lucide-react';
import { PageHeader, PageHeaderAction } from '@/shared/components/crud/PageHeader';
import { ResourceListState } from '@/shared/components/crud/ResourceListState';
import RowActions from '@/shared/components/crud/RowActions';
import PageBody from '@/shared/components/layout/PageBody';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { useCrudListState } from '@/shared/hooks/crud/useCrudListState';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { useTokens } from '@/modules/tokens/hooks/useTokens';
import { getTokenColumns } from '@/modules/tokens/components/columns';
import { TokenFormDialog } from '@/modules/tokens/components/TokenFormDialog';
import type { Token } from '@/modules/tokens/contracts/token';

const Tokens = () => {
    const { list, create, update, remove } = useTokens();

    const state = useCrudListState<Token>({
        remove: (id) => remove.send(id),
        removing: remove.loading,
        getId: (t) => t.id,
        deletedMessage: () => 'Token borrado.',
        deleteErrorFallback: 'No se pudo borrar el token.',
    });

    const columns = getTokenColumns();

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <PageHeader
                    title='Tokens'
                    description='Gestiona las contraseñas de aplicación de los usuarios.'
                    action={<PageHeaderAction icon={Plus} label='Nuevo token' onClick={state.openCreate} />}
                />

                <ResourceListState
                    label='Tokens'
                    loading={list.loading}
                    error={list.error}
                    data={list.data}
                    columns={columns}
                    getRowId={(t) => t.id}
                    renderActions={(t) => <RowActions onEdit={() => state.openEdit(t)} onDelete={() => state.setToDelete(t)} isBusy={state.busyId === t.id} />}
                    searchPlaceholder='Buscar tokens…'
                    errorFallback='No se pudieron cargar los tokens.'
                    emptyState={
                        <EmptyState
                            icon={KeyRound}
                            title='No hay tokens todavía'
                            description='Crea una contraseña de aplicación para que un cliente se autentique.'
                            action={
                                <Button onPress={state.openCreate}>
                                    <Plus className='size-4' />
                                    Nuevo token
                                </Button>
                            }
                        />
                    }
                />

                <TokenFormDialog
                    open={state.formOpen}
                    onOpenChange={state.setFormOpen}
                    token={state.editing}
                    onCreate={(input) => create.send(input)}
                    onUpdate={(id, input) => update.send(id, input)}
                />

                <ConfirmDeleteDialog
                    item={state.toDelete}
                    onOpenChange={(open) => !open && state.setToDelete(null)}
                    onConfirm={state.confirmDelete}
                    pending={state.deletePending}
                    title='¿Borrar token?'
                    describe={(token) => (
                        <>
                            Se eliminará el token de <strong>{token.email}</strong> de forma permanente.
                            Esta acción no se puede deshacer.
                        </>
                    )}
                />
            </div>
        </PageBody>
    );
};

export default Tokens;
