import * as React from 'react';
import { toast } from 'sonner';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

import { apiErrorMessage } from '@/lib/api';
import { applyApiFieldErrors } from '@/lib/form';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { Spinner } from '@/components/ui/spinner';

interface CrudFormDialogProps<TValues extends FieldValues> {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: UseFormReturn<TValues>;
    isEdit: boolean;
    isPending: boolean;
    title: string | { create: string; edit: string };
    description?: React.ReactNode | { create: React.ReactNode; edit: React.ReactNode };
    onSubmit: (values: TValues) => Promise<void | 'keep-open'>;
    contentClassName?: string;
    children: React.ReactNode;
}

export function CrudFormDialog<TValues extends FieldValues>({
    open,
    onOpenChange,
    form,
    isEdit,
    isPending,
    title,
    description,
    onSubmit,
    contentClassName,
    children,
}: CrudFormDialogProps<TValues>) {
    const handleSubmit = async (values: TValues) => {
        try {
            const outcome = await onSubmit(values);
            if (outcome !== 'keep-open') onOpenChange(false);
        } catch (error) {
            if (!applyApiFieldErrors(form, error)) {
                toast.error(apiErrorMessage(error, 'Ocurrió un error inesperado.'));
            }
        }
    };

    const titleText = typeof title === 'string'
        ? title
        : (isEdit ? title.edit : title.create);
    const descNode = description == null
        ? undefined
        : (typeof description === 'object' && description !== null && 'create' in (description as object)
                ? (isEdit ? (description as { edit: React.ReactNode }).edit : (description as { create: React.ReactNode }).create)
                : description as React.ReactNode);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={contentClassName}>
                <DialogHeader>
                    <DialogTitle>{titleText}</DialogTitle>
                    {descNode != null && descNode !== '' && (
                        <DialogDescription>{descNode}</DialogDescription>
                    )}
                </DialogHeader>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(handleSubmit)}
                        className="space-y-4"
                    >
                        {children}
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isPending}>
                                {isPending && <Spinner />}
                                {isEdit ? 'Guardar' : 'Crear'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
