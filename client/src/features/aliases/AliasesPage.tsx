import * as React from 'react';
import { AtSign, Plus } from 'lucide-react';
import type { Alias } from '@/shared';

import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import { useAliases, useDeleteAlias } from '@/features/aliases/api';
import { getAliasColumns } from '@/features/aliases/columns';
import { AliasFormDialog } from '@/features/aliases/AliasFormDialog';

export function AliasesPage() {
    const { data: aliases, isLoading, isError, error } = useAliases();
    const deleteMutation = useDeleteAlias();

    const list = useCrudListState<Alias>({
        deleteMutation,
        getId: (a) => a.email,
        deletedMessage: (a) => `Alias ${a.email} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el alias.',
    });

    const columns = React.useMemo(
        () =>
            getAliasColumns({
                onEdit: list.openEdit,
                onDelete: list.setToDelete,
                busyId: list.busyId,
            }),
        [list.busyId, list.openEdit, list.setToDelete],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Alias"
                description="Gestiona los alias de correo de Mailu."
                action={
                    <PageHeaderAction
                        icon={Plus}
                        label="Nuevo alias"
                        onClick={list.openCreate}
                    />
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={aliases}
                columns={columns}
                searchPlaceholder="Buscar alias…"
                errorFallback="No se pudieron cargar los alias."
                emptyState={
                    <EmptyState
                        icon={AtSign}
                        title="No hay alias todavía"
                        description="Crea un alias para redirigir correo a una o varias direcciones."
                        action={
                            <Button onClick={list.openCreate}>
                                <Plus className="h-4 w-4" />
                                Nuevo alias
                            </Button>
                        }
                    />
                }
            />

            <AliasFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
                alias={list.editing}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar alias?"
                describeBold={(a) => a.email}
            />
        </div>
    );
}
