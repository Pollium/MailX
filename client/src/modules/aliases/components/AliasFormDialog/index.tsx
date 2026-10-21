import { useEffect, useState } from 'react';
import { Switch } from '@heroui/react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Field } from '@/shared/components/forms/Field';
import { CrudFormDialog } from '@/shared/components/crud/CrudFormDialog';
import { parseCommaList } from '@/shared/utils/csv';
import { notify } from '@/shared/services/toast';
import { CreateAliasSchema } from '@/modules/aliases/contracts/alias';
import type {
    Alias,
    CreateAliasInput,
    UpdateAliasInput,
} from '@/modules/aliases/contracts/alias';

interface AliasFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    alias: Alias | null;
    onCreate: (input: CreateAliasInput) => Promise<Alias>;
    onUpdate: (id: string, input: UpdateAliasInput) => Promise<Alias>;
}

const EMPTY: CreateAliasInput = { email: '', destination: [], comment: '', wildcard: false };

export const AliasFormDialog = ({ open, onOpenChange, alias, onCreate, onUpdate }: AliasFormDialogProps) => {
    const isEdit = Boolean(alias);
    const [destinationText, setDestinationText] = useState('');

    const form = useForm({
        schema: CreateAliasSchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            if (alias) {
                await onUpdate(alias.email, {
                    destination: values.destination,
                    comment: values.comment,
                    wildcard: values.wildcard,
                });
                notify.success('Alias actualizado.');
            } else {
                await onCreate(values);
                notify.success('Alias creado.');
            }
            onOpenChange(false);
        },
    });

    useEffect(() => {
        if (!open) return;
        if (alias) {
            // Limpia errores y touched de la apertura anterior.
            form.reset();
            form.setValues({
                email: alias.email,
                destination: alias.destination,
                comment: alias.comment ?? '',
                wildcard: alias.wildcard,
            });
            setDestinationText(alias.destination.join(', '));
        } else {
            form.reset();
            setDestinationText('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, alias]);

    return (
        <CrudFormDialog
            isOpen={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            title={{ create: 'Nuevo alias', edit: 'Editar alias' }}
        >
            {isEdit ? (
                <div className='rounded-md border border-border bg-muted-surface/40 px-3 py-2 text-sm'>
                    Alias: <span className='font-medium'>{alias?.email}</span>
                </div>
            ) : (
                <Field form={form} name='email' label='Email del alias' placeholder='ventas@example.com' />
            )}

            <Field form={form} name='destination'>
                {(binding) => (
                    <div className='flex flex-col gap-1'>
                        <span className='text-sm'>Destinos</span>
                        <input
                            className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                            placeholder='user@example.com, otro@example.com'
                            value={destinationText}
                            onBlur={binding.onBlur}
                            onChange={(e) => {
                                const text = e.target.value;
                                setDestinationText(text);
                                binding.onChange(parseCommaList(text));
                            }}
                        />
                        <span className='text-xs text-muted-foreground'>Separa varios destinos con comas.</span>
                        {binding.isInvalid ? (
                            <span className='text-xs text-[var(--danger)]'>{binding.errorMessage}</span>
                        ) : null}
                    </div>
                )}
            </Field>

            <Field form={form} name='comment' label='Comentario' placeholder='Opcional' />

            <div className='flex flex-col gap-1'>
                <Switch
                    isSelected={form.values.wildcard}
                    onChange={(isSelected) => form.setValues({ wildcard: isSelected })}
                    isDisabled={form.submitting}
                >
                    <Switch.Content>
                        <Switch.Control>
                            <Switch.Thumb />
                        </Switch.Control>
                        Comodín
                    </Switch.Content>
                </Switch>
                <span className='text-xs text-muted-foreground'>Captura cualquier dirección del patrón (wildcard).</span>
            </div>
        </CrudFormDialog>
    );
};
