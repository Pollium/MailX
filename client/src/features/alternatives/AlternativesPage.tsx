import * as React from 'react';
import { Network, Plus } from 'lucide-react';
import type { Alternative } from '@/shared';

import { useAuth } from '@/auth/auth-context';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import {
    useAlternatives,
    useDeleteAlternative,
} from '@/features/alternatives/api';
import { getAlternativeColumns } from '@/features/alternatives/columns';
import { AlternativeFormDialog } from '@/features/alternatives/AlternativeFormDialog';

export function AlternativesPage() {
    const { user } = useAuth();
    const canManage = user?.role === 'global_admin';

    const { data: alternatives, isLoading, isError, error } = useAlternatives();
    const deleteMutation = useDeleteAlternative();

    const list = useCrudListState<Alternative>({
        deleteMutation,
        getId: (a) => a.name,
        deletedMessage: (a) => `Alternativo ${a.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el alternativo.',
    });

    const columns = React.useMemo(
        () =>
            getAlternativeColumns({
                onDelete: list.setToDelete,
                canManage,
                busyId: list.busyId,
            }),
        [canManage, list.busyId, list.setToDelete],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Alternativos"
                description="Dominios alternativos que apuntan a un dominio primario."
                action={
                    canManage && (
                        <PageHeaderAction
                            icon={Plus}
                            label="Nueva alternativa"
                            onClick={() => list.setFormOpen(true)}
                        />
                    )
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={alternatives}
                columns={columns}
                searchPlaceholder="Buscar alternativos…"
                errorFallback="No se pudieron cargar los alternativos."
                emptyState={
                    <EmptyState
                        icon={Network}
                        title="No hay alternativos todavía"
                        description={
                            canManage
                                ? 'Añade un dominio alternativo que apunte a un dominio primario.'
                                : 'Cuando se añadan alternativos aparecerán aquí.'
                        }
                        action={
                            canManage ? (
                                <Button onClick={() => list.setFormOpen(true)}>
                                    <Plus className="h-4 w-4" />
                                    Nueva alternativa
                                </Button>
                            ) : undefined
                        }
                    />
                }
            />

            <AlternativeFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar alternativo?"
                describeBold={(alternative) => alternative.name}
            />
        </div>
    );
}
