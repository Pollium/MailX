import * as React from 'react';
import { Plus, Server } from 'lucide-react';
import type { Relay } from '@/shared';

import { useAuth } from '@/auth/auth-context';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import { useDeleteRelay, useRelays } from '@/features/relays/api';
import { getRelayColumns } from '@/features/relays/columns';
import { RelayFormDialog } from '@/features/relays/RelayFormDialog';

export function RelaysPage() {
    const { user } = useAuth();
    const canManage = user?.role === 'global_admin';

    const { data: relays, isLoading, isError, error } = useRelays();
    const deleteMutation = useDeleteRelay();

    const list = useCrudListState<Relay>({
        deleteMutation,
        getId: (r) => r.name,
        deletedMessage: (r) => `Relay ${r.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el relay.',
    });

    const columns = React.useMemo(
        () =>
            getRelayColumns({
                onEdit: list.openEdit,
                onDelete: list.setToDelete,
                canManage,
                busyId: list.busyId,
            }),
        [canManage, list.busyId, list.openEdit, list.setToDelete],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Relays"
                description="Gestiona los relays de correo de Mailu."
                action={
                    canManage && (
                        <PageHeaderAction
                            icon={Plus}
                            label="Nuevo relay"
                            onClick={list.openCreate}
                        />
                    )
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={relays}
                columns={columns}
                searchPlaceholder="Buscar relays…"
                errorFallback="No se pudieron cargar los relays."
                emptyState={
                    <EmptyState
                        icon={Server}
                        title="No hay relays todavía"
                        description={
                            canManage
                                ? 'Configura un relay para enrutar el correo saliente de un dominio.'
                                : 'Cuando se añadan relays aparecerán aquí.'
                        }
                        action={
                            canManage ? (
                                <Button onClick={list.openCreate}>
                                    <Plus className="h-4 w-4" />
                                    Nuevo relay
                                </Button>
                            ) : undefined
                        }
                    />
                }
            />

            <RelayFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
                relay={list.editing}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar relay?"
                describeBold={(relay) => relay.name}
            />
        </div>
    );
}
