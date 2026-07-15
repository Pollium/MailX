import * as React from 'react';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';

interface ConfirmDeleteDialogProps<T> {
    item: T | null;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => Promise<void> | void;
    pending?: boolean;
    title: string;
    describe?: (item: T) => React.ReactNode;
    describeBold?: (item: T) => React.ReactNode;
}

export function ConfirmDeleteDialog<T>({
    item,
    onOpenChange,
    onConfirm,
    pending = false,
    title,
    describe,
    describeBold,
}: ConfirmDeleteDialogProps<T>) {
    const renderDescribe = (current: T): React.ReactNode => {
        if (describe) return describe(current);
        if (describeBold) {
            return (
                <>
                    Se eliminará <strong>{describeBold(current)}</strong> de forma
                    permanente. Esta acción no se puede deshacer.
                </>
            );
        }
        return null;
    };

    return (
        <AlertDialog open={Boolean(item)} onOpenChange={(open) => !open && onOpenChange(false)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {item ? renderDescribe(item) : null}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={(e) => {
                            e.preventDefault();
                            void onConfirm();
                        }}
                        disabled={pending}
                    >
                        {pending && <Spinner />}
                        Borrar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
