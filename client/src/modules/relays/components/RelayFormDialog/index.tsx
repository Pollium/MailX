import { useEffect } from 'react';
import { CrudFormDialog } from '@/shared/components/crud/CrudFormDialog';
import { Field } from '@/shared/components/forms/Field';
import { useForm } from '@/shared/hooks/forms/useForm';
import { notify } from '@/shared/services/toast';
import { CreateRelaySchema } from '@/modules/relays/contracts/relay';
import type {
    Relay,
    CreateRelayInput,
    UpdateRelayInput,
} from '@/modules/relays/contracts/relay';

interface RelayFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    relay: Relay | null;
    onCreate: (input: CreateRelayInput) => Promise<Relay>;
    onUpdate: (id: string, input: UpdateRelayInput) => Promise<Relay>;
}

const EMPTY: CreateRelayInput = { name: '', smtp: '', comment: '' };

export const RelayFormDialog = ({ open, onOpenChange, relay, onCreate, onUpdate }: RelayFormDialogProps) => {
    const isEdit = Boolean(relay);

    const form = useForm({
        schema: CreateRelaySchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            if (relay) {
                await onUpdate(relay.name, { smtp: values.smtp, comment: values.comment });
                notify.success('Relay actualizado.');
            } else {
                await onCreate(values);
                notify.success('Relay creado.');
            }
            onOpenChange(false);
        },
    });

    useEffect(() => {
        if (!open) return;
        if (relay) {
            // Limpia errores y touched de la apertura anterior.
            form.reset();
            form.setValues({
                name: relay.name,
                smtp: relay.smtp ?? '',
                comment: relay.comment ?? '',
            });
        } else {
            form.reset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, relay]);

    return (
        <CrudFormDialog
            isOpen={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            title={{ create: 'Nuevo relay', edit: 'Editar relay' }}
        >
            {isEdit ? (
                <div className='rounded-md border border-border bg-muted-surface/40 px-3 py-2 text-sm'>
                    Dominio: <span className='font-medium'>{relay?.name}</span>
                </div>
            ) : (
                <Field form={form} name='name' label='Dominio' placeholder='example.com' />
            )}
            <Field form={form} name='smtp' label='SMTP' placeholder='host:puerto opcional' />
            <Field form={form} name='comment' label='Comentario' placeholder='Opcional' />
        </CrudFormDialog>
    );
};
