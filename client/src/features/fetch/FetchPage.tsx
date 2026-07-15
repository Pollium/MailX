import * as React from 'react';
import { Download, Plus } from 'lucide-react';
import type { Fetch } from '@/shared';

import { useAuth } from '@/auth/auth-context';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import { useDeleteFetch, useFetches } from '@/features/fetch/api';
import { getFetchColumns } from '@/features/fetch/columns';
import { FetchFormDialog } from '@/features/fetch/FetchFormDialog';

export function FetchPage() {
    const { user } = useAuth();
    const isPlainUser = user?.role === 'user';

    const { data: fetches, isLoading, isError, error } = useFetches();
    const deleteMutation = useDeleteFetch();

    const list = useCrudListState<Fetch, number>({
        deleteMutation,
        getId: (f) => f.id,
        deletedMessage: () => 'Cuenta externa borrada.',
        deleteErrorFallback: 'No se pudo borrar la cuenta externa.',
    });

    const columns = React.useMemo(
        () =>
            getFetchColumns({
                onEdit: list.openEdit,
                onDelete: list.setToDelete,
                busyId: list.busyId,
            }),
        [list.busyId, list.openEdit, list.setToDelete],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Cuentas externas"
                description="Descarga correo de cuentas POP3/IMAP remotas a buzones de Mailu."
                action={
                    <PageHeaderAction
                        icon={Plus}
                        label="Nueva cuenta"
                        onClick={list.openCreate}
                    />
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={fetches}
                columns={columns}
                searchPlaceholder="Buscar cuentas…"
                errorFallback="No se pudieron cargar las cuentas externas."
                emptyState={
                    <EmptyState
                        icon={Download}
                        title="Sin cuentas externas"
                        description="Configura una cuenta remota para traer su correo a tu buzón de Mailu automáticamente."
                        action={
                            <Button onClick={list.openCreate}>
                                <Plus className="h-4 w-4" />
                                Nueva cuenta
                            </Button>
                        }
                    />
                }
            />

            <FetchFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
                fetch={list.editing}
                defaultUserEmail={isPlainUser ? user?.email : undefined}
                lockUserEmail={isPlainUser}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar cuenta externa?"
                describeBold={(fetch) => `${fetch.username}@${fetch.host}`}
            />
        </div>
    );
}
