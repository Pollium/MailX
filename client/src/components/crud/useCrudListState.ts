import * as React from 'react';
import { toast } from 'sonner';
import type { UseMutationResult } from '@tanstack/react-query';

import { apiErrorMessage } from '@/lib/api';

interface UseCrudListStateArgs<T, Id extends string | number> {
    deleteMutation: UseMutationResult<unknown, unknown, Id>;
    getId: (item: T) => Id;
    deletedMessage: (item: T) => string;
    deleteErrorFallback: string;
}

export function useCrudListState<T, Id extends string | number = string>({
    deleteMutation,
    getId,
    deletedMessage,
    deleteErrorFallback,
}: UseCrudListStateArgs<T, Id>) {
    const [formOpen, setFormOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<T | null>(null);
    const [toDelete, setToDelete] = React.useState<T | null>(null);

    const openCreate = React.useCallback(() => {
        setEditing(null);
        setFormOpen(true);
    }, []);

    const openEdit = React.useCallback((item: T) => {
        setEditing(item);
        setFormOpen(true);
    }, []);

    const confirmDelete = React.useCallback(async () => {
        if (!toDelete) return;
        try {
            await deleteMutation.mutateAsync(getId(toDelete));
            toast.success(deletedMessage(toDelete));
        } catch (err) {
            toast.error(apiErrorMessage(err, deleteErrorFallback));
        } finally {
            setToDelete(null);
        }
    }, [toDelete, deleteMutation, getId, deletedMessage, deleteErrorFallback]);

    const busyId = (deleteMutation.isPending
        ? (deleteMutation.variables ?? null)
        : null) as Id | null;

    return {
        formOpen,
        setFormOpen,
        editing,
        openCreate,
        openEdit,
        toDelete,
        setToDelete,
        confirmDelete,
        busyId,
        deletePending: deleteMutation.isPending,
    };
}
