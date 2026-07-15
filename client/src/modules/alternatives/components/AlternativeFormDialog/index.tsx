import { useEffect } from 'react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Field } from '@/shared/components/forms/Field';
import { CrudFormDialog } from '@/shared/components/crud/CrudFormDialog';
import { notify } from '@/shared/services/toast';
import { CreateAlternativeSchema } from '@/modules/alternatives/contracts/alternative';
import type {
    Alternative,
    CreateAlternativeInput,
    UpdateAlternativeInput,
} from '@/modules/alternatives/contracts/alternative';

interface AlternativeFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    alternative: Alternative | null;
    onCreate: (input: CreateAlternativeInput) => Promise<Alternative>;
    onUpdate: (id: string, input: UpdateAlternativeInput) => Promise<Alternative>;
}

const EMPTY: CreateAlternativeInput = { name: '', domain: '' };

export const AlternativeFormDialog = ({
    open,
    onOpenChange,
    alternative,
    onCreate,
    onUpdate,
}: AlternativeFormDialogProps) => {
    const isEdit = Boolean(alternative);

    const form = useForm({
        schema: CreateAlternativeSchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            if (alternative) {
                await onUpdate(alternative.name, { domain: values.domain });
                notify.success('Alternativo actualizado.');
            } else {
                await onCreate(values);
                notify.success('Alternativo creado.');
            }
            onOpenChange(false);
        },
    });

    useEffect(() => {
        if (!open) return;
        if (alternative) {
            form.setValues({ name: alternative.name, domain: alternative.domain });
        } else {
            form.reset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, alternative]);

    return (
        <CrudFormDialog
            isOpen={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            title={{ create: 'Nueva alternativa', edit: 'Editar alternativa' }}
        >
            {isEdit ? (
                <div className='rounded-md border border-border bg-muted/40 px-3 py-2 text-sm'>
                    Alternativo: <span className='font-medium'>{alternative?.name}</span>
                </div>
            ) : (
                <Field form={form} name='name' label='FQDN alternativo' placeholder='alt.example.com' />
            )}
            <Field form={form} name='domain' label='Dominio primario' placeholder='example.com' />
        </CrudFormDialog>
    );
};
