import { useEffect, useState } from 'react';
import { Button } from '@heroui/react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';
import { Modal } from '@/shared/components/overlay/Modal';
import { notify } from '@/shared/services/toast';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { useCreateFolder } from '@/modules/mail-legacy/hooks/useMail';
import { CreateFolderFormSchema } from '@/modules/mail-legacy/contracts/mail';
import type { MailFolder } from '@/modules/mail-legacy/contracts/mail';

interface CreateFolderDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    folders: MailFolder[] | undefined;
}

export function CreateFolderDialog({
    open,
    onOpenChange,
    folders,
}: CreateFolderDialogProps) {
    const [parent, setParent] = useState('');
    const createFolder = useCreateFolder();

    const form = useForm({
        schema: CreateFolderFormSchema,
        initialValues: { name: '' },
        onSubmit: async (values) => {
            try {
                await createFolder.send({
                    name: values.name.trim(),
                    parent: parent || null,
                });
                notify.success('Carpeta creada.');
                onOpenChange(false);
            } catch (err) {
                notify.error(errorMessage(err, 'No se pudo crear.'));
            }
        },
    });

    useEffect(() => {
        if (open) {
            form.reset();
            setParent('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    return (
        <Modal isOpen={open} onClose={() => !form.submitting && onOpenChange(false)}>
            <div className='space-y-4'>
                <div className='space-y-1'>
                    <h2 className='text-lg font-semibold'>Nueva carpeta</h2>
                    <p className='text-sm text-muted-foreground'>
                        Crea una carpeta para organizar tu correo.
                    </p>
                </div>
                <Form form={form} className='space-y-4'>
                    <Field
                        form={form}
                        name='name'
                        label='Nombre'
                        placeholder='p. ej. Proyectos'
                    />
                    <div className='flex flex-col gap-1'>
                        <span className='text-sm'>Carpeta padre (opcional)</span>
                        <select
                            value={parent}
                            onChange={(e) => setParent(e.target.value)}
                            className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                        >
                            <option value=''>Sin carpeta padre</option>
                            {folders
                                ?.filter((f) => f.specialUse !== 'trash')
                                .map((f) => (
                                    <option key={f.path} value={f.path}>
                                        {' '.repeat(f.level * 2)}
                                        {f.name}
                                    </option>
                                ))}
                        </select>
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
                            Crear
                        </Button>
                    </div>
                </Form>
            </div>
        </Modal>
    );
}
