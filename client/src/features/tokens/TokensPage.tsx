import * as React from 'react';
import { KeyRound, Plus } from 'lucide-react';
import type { Token } from '@/shared';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import { useDeleteToken, useTokens } from '@/features/tokens/api';
import { getTokenColumns } from '@/features/tokens/columns';
import { TokenFormDialog } from '@/features/tokens/TokenFormDialog';

export function TokensPage() {
    const { data: tokens, isLoading, isError, error } = useTokens();
    const deleteMutation = useDeleteToken();

    const list = useCrudListState<Token>({
        deleteMutation,
        getId: (t) => t.id,
        deletedMessage: () => 'Token borrado.',
        deleteErrorFallback: 'No se pudo borrar el token.',
    });

    const columns = React.useMemo(
        () =>
            getTokenColumns({
                onEdit: list.openEdit,
                onDelete: list.setToDelete,
                busyId: list.busyId,
            }),
        [list.busyId, list.openEdit, list.setToDelete],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Tokens"
                description="Gestiona las contraseñas de aplicación de los usuarios."
                action={
                    <PageHeaderAction
                        icon={Plus}
                        label="Nuevo token"
                        onClick={list.openCreate}
                    />
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={tokens}
                columns={columns}
                searchPlaceholder="Buscar tokens…"
                errorFallback="No se pudieron cargar los tokens."
                emptyState={
                    <EmptyState
                        icon={KeyRound}
                        title="No hay tokens todavía"
                        description="Crea una contraseña de aplicación para que un cliente se autentique."
                        action={
                            <Button onClick={list.openCreate}>
                                <Plus className="h-4 w-4" />
                                Nuevo token
                            </Button>
                        }
                    />
                }
            />

            <TokenFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
                token={list.editing}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar token?"
                describe={(token) => (
                    <>
                        Se eliminará el token de <strong>{token.email}</strong> de forma
                        permanente. Las aplicaciones que lo usen dejarán de autenticarse.
                        Esta acción no se puede deshacer.
                    </>
                )}
            />
        </div>
    );
}
