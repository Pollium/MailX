import { useEffect, useState } from 'react';
import { Button } from '@heroui/react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';
import { Modal } from '@/shared/components/overlay/Modal';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/services/toast';
import { errorMessage, TAG_COLORS } from '@/modules/mail-legacy/utils';
import { useCreateTag } from '@/modules/mail-legacy/hooks/useMail';
import { CreateTagFormSchema } from '@/modules/mail-legacy/contracts/mail';

export function CreateTagDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [color, setColor] = useState<string>(TAG_COLORS[0].value);
    const createTag = useCreateTag();

    const form = useForm({
        schema: CreateTagFormSchema,
        initialValues: { name: '' },
        onSubmit: async (values) => {
            try {
                await createTag.send({ name: values.name.trim(), color });
                notify.success('Etiqueta creada.');
                onOpenChange(false);
            } catch (err) {
                notify.error(errorMessage(err, 'No se pudo crear.'));
            }
        },
    });

    useEffect(() => {
        if (open) {
            form.reset();
            setColor(TAG_COLORS[0].value);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    return (
        <Modal isOpen={open} onClose={() => !form.submitting && onOpenChange(false)}>
            <div className='space-y-4'>
                <div className='space-y-1'>
                    <h2 className='text-lg font-semibold'>Nueva etiqueta</h2>
                    <p className='text-sm text-muted-foreground'>
                        Crea una etiqueta de color para clasificar tus mensajes.
                    </p>
                </div>
                <Form form={form} className='space-y-4'>
                    <Field
                        form={form}
                        name='name'
                        label='Nombre'
                        placeholder='p. ej. Importante'
                    />
                    <div className='flex flex-col gap-1'>
                        <span className='text-sm'>Color</span>
                        <div className='flex flex-wrap gap-2'>
                            {TAG_COLORS.map((c) => (
                                <button
                                    key={c.value}
                                    type='button'
                                    aria-label={c.name}
                                    onClick={() => setColor(c.value)}
                                    className={cn(
                                        'flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110',
                                        color === c.value &&
                                            'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                                    )}
                                    style={{ backgroundColor: c.value }}
                                />
                            ))}
                        </div>
                    </div>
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
                            Crear etiqueta
                        </Button>
                    </div>
                </Form>
            </div>
        </Modal>
    );
}
