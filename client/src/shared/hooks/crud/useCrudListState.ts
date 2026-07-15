import { useCallback, useState } from 'react';
import { ApiError } from '@/shared/services/ApiError';
import { notify } from '@/shared/services/toast';

interface UseCrudListStateArgs<T, Id extends string | number> {
    remove: (id: Id) => Promise<unknown>;
    removing: boolean;
    getId: (item: T) => Id;
    deletedMessage: (item: T) => string;
    deleteErrorFallback: string;
}

export function useCrudListState<T, Id extends string | number = string>({
    remove,
    removing,
    getId,
    deletedMessage,
    deleteErrorFallback,
}: UseCrudListStateArgs<T, Id>) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<T | null>(null);
    const [toDelete, setToDelete] = useState<T | null>(null);

    const openCreate = useCallback(() => {
        setEditing(null);
        setFormOpen(true);
    }, []);

    const openEdit = useCallback((item: T) => {
        setEditing(item);
        setFormOpen(true);
    }, []);

    const confirmDelete = useCallback(async () => {
        if (!toDelete) return;
        try {
            await remove(getId(toDelete));
            notify.success(deletedMessage(toDelete));
        } catch (err) {
            notify.error(err instanceof ApiError ? err.message : deleteErrorFallback);
        } finally {
            setToDelete(null);
        }
    }, [toDelete, remove, getId, deletedMessage, deleteErrorFallback]);

    const busyId: Id | null = removing && toDelete ? getId(toDelete) : null;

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
        deletePending: removing,
    };
}
