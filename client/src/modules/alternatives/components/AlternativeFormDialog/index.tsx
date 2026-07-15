import { useEffect } from 'react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Field } from '@/shared/components/forms/Field';
import { CrudFormDialog } from '@/shared/components/crud/CrudFormDialog';
import { notify } from '@/shared/services/toast';
import { CreateAlternativeSchema } from '@/modules/alternatives/contracts/alternative';
import type { CreateAlternativeInput } from '@/modules/alternatives/contracts/alternative';

// Alternativos: solo alta (el backend no expone update).
interface AlternativeFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreate: (input: CreateAlternativeInput) => Promise<unknown>;
}

const EMPTY: CreateAlternativeInput = { name: '', domain: '' };

export const AlternativeFormDialog = ({ open, onOpenChange, onCreate }: AlternativeFormDialogProps) => {
    const form = useForm({
        schema: CreateAlternativeSchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            await onCreate(values);
            notify.success('Alternativo creado.');
            onOpenChange(false);
        },
    });

    useEffect(() => {
        if (open) form.reset();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    return (
        <CrudFormDialog isOpen={open} onOpenChange={onOpenChange} form={form} isEdit={false} title='Nueva alternativa'>
            <Field form={form} name='name' label='FQDN alternativo' placeholder='alt.example.com' />
            <Field form={form} name='domain' label='Dominio primario' placeholder='example.com' />
        </CrudFormDialog>
    );
};
