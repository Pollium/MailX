import { Button } from '@heroui/react';
import { Modal } from '@/shared/components/overlay/Modal';
import { Form } from '@/shared/components/forms/Form';
import type { ReactNode } from 'react';
import type { AnySchema, FormApi } from '@/shared/contracts/form';

interface CrudFormDialogProps<S extends AnySchema> {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    form: FormApi<S>;
    isEdit: boolean;
    title: string | { create: string; edit: string };
    children: ReactNode;
    size?: 'sm' | 'md' | 'lg';
}

// El cierre en éxito lo decide el onSubmit del form (el módulo llama onOpenChange(false)
// tras la mutación). En error, useForm deja el diálogo abierto con submitError/fields.
export function CrudFormDialog<S extends AnySchema>({
    isOpen,
    onOpenChange,
    form,
    isEdit,
    title,
    children,
    size = 'md',
}: CrudFormDialogProps<S>) {
    const heading = typeof title === 'string' ? title : isEdit ? title.edit : title.create;

    return (
        <Modal isOpen={isOpen} onClose={() => !form.submitting && onOpenChange(false)} size={size}>
            <div className='space-y-4'>
                <h2 className='text-lg font-semibold'>{heading}</h2>
                <Form form={form} className='space-y-4'>
                    {children}
                    <div className='flex justify-end gap-2 pt-2'>
                        <Button
                            type='button'
                            variant='ghost'
                            onPress={() => onOpenChange(false)}
                            isDisabled={form.submitting}
                        >
                            Cancelar
                        </Button>
                        <Button type='submit' isPending={form.submitting}>
                            {isEdit ? 'Guardar' : 'Crear'}
                        </Button>
                    </div>
                </Form>
            </div>
        </Modal>
    );
}
