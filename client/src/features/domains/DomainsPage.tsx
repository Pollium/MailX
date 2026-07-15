import * as React from 'react';
import { Globe, Plus } from 'lucide-react';
import type { Domain } from '@/shared';

import { useAuth } from '@/auth/auth-context';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { PageHeader, PageHeaderAction } from '@/components/crud/PageHeader';
import { ResourceListState } from '@/components/crud/ResourceListState';
import { useCrudListState } from '@/components/crud/useCrudListState';
import { useDeleteDomain, useDomains, useDomainsDnsSummary } from '@/features/domains/api';
import { getDomainColumns } from '@/features/domains/columns';
import { DomainFormDialog } from '@/features/domains/DomainFormDialog';

export function DomainsPage() {
    const { user } = useAuth();
    const canManage = user?.role === 'global_admin';

    const { data: domains, isLoading, isError, error } = useDomains();
    const deleteMutation = useDeleteDomain();

    const dnsSummary = useDomainsDnsSummary();
    const dnsStatus = React.useMemo(
        () => new Map((dnsSummary.data ?? []).map((d) => [d.name, d.status])),
        [dnsSummary.data],
    );

    const list = useCrudListState<Domain>({
        deleteMutation,
        getId: (d) => d.name,
        deletedMessage: (d) => `Dominio ${d.name} borrado.`,
        deleteErrorFallback: 'No se pudo borrar el dominio.',
    });

    const columns = React.useMemo(
        () =>
            getDomainColumns({
                onEdit: list.openEdit,
                onDelete: list.setToDelete,
                canManage,
                busyId: list.busyId,
                dnsStatus,
            }),
        [canManage, list.busyId, list.openEdit, list.setToDelete, dnsStatus],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Dominios"
                description="Gestiona los dominios de correo de Mailu."
                action={
                    canManage && (
                        <PageHeaderAction
                            icon={Plus}
                            label="Nuevo dominio"
                            onClick={list.openCreate}
                        />
                    )
                }
            />

            <ResourceListState
                isLoading={isLoading}
                isError={isError}
                error={error}
                data={domains}
                columns={columns}
                searchPlaceholder="Buscar dominios…"
                errorFallback="No se pudieron cargar los dominios."
                emptyState={
                    <EmptyState
                        icon={Globe}
                        title="No hay dominios todavía"
                        description={
                            canManage
                                ? 'Crea tu primer dominio para empezar a gestionar el correo.'
                                : 'Cuando se añadan dominios aparecerán aquí.'
                        }
                        action={
                            canManage ? (
                                <Button onClick={list.openCreate}>
                                    <Plus className="h-4 w-4" />
                                    Nuevo dominio
                                </Button>
                            ) : undefined
                        }
                    />
                }
            />

            <DomainFormDialog
                open={list.formOpen}
                onOpenChange={list.setFormOpen}
                domain={list.editing}
            />

            <ConfirmDeleteDialog
                item={list.toDelete}
                onOpenChange={(open) => !open && list.setToDelete(null)}
                onConfirm={list.confirmDelete}
                pending={list.deletePending}
                title="¿Borrar dominio?"
                describeBold={(d) => d.name}
            />
        </div>
    );
}
