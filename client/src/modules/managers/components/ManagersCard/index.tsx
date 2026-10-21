import { Button } from '@heroui/react';
import { Trash2, UserPlus } from 'lucide-react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';
import { notify } from '@/shared/services/toast';
import { useManagers } from '@/modules/managers/hooks/useManagers';
import { CreateManagerSchema } from '@/modules/managers/contracts/manager';

export function ManagersCard({ domain }: { domain: string }) {
    const { list, add, remove } = useManagers(domain);

    const form = useForm({
        schema: CreateManagerSchema,
        initialValues: { email: '' },
        onSubmit: async (values) => {
            await add.send(values);
            notify.success(`${values.email} añadido como manager.`);
            form.reset();
        },
    });

    const onRemove = async (email: string) => {
        try {
            await remove.send(email);
            notify.success(`${email} ya no es manager.`);
        } catch {
            notify.error('No se pudo quitar el manager.');
        }
    };

    return (
        <div className='rounded-xl border border-border bg-card p-5 text-card-foreground'>
            <div className='space-y-1'>
                <h2 className='text-base font-semibold'>Managers</h2>
                <p className='text-sm text-muted-foreground'>
                    Usuarios con permiso para administrar este dominio.
                </p>
            </div>

            <Form form={form} className='mt-4 flex items-start gap-2'>
                <div className='flex-1'>
                    <Field form={form} name='email' type='email' placeholder='usuario@example.com' />
                </div>
                <Button type='submit' isPending={form.submitting}>
                    <UserPlus className='size-4' />
                    Añadir
                </Button>
            </Form>

            <div className='mt-4'>
                {list.loading && list.data.length === 0 ? (
                    <p className='py-2 text-sm text-muted-foreground'>Cargando…</p>
                ) : list.data.length > 0 ? (
                    <ul className='divide-y divide-border rounded-md border border-border'>
                        {list.data.map((m) => (
                            <li key={m.email} className='flex items-center justify-between px-3 py-2'>
                                <span className='text-sm'>{m.email}</span>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    isIconOnly
                                    aria-label={`Quitar ${m.email}`}
                                    isDisabled={remove.loading}
                                    onPress={() => void onRemove(m.email)}
                                >
                                    <Trash2 className='size-4 text-destructive' />
                                </Button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className='text-sm text-muted-foreground'>
                        Este dominio no tiene managers asignados.
                    </p>
                )}
            </div>
        </div>
    );
}
