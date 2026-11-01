import { useEffect } from 'react';
import { CrudFormDialog } from '@/shared/components/crud/CrudFormDialog';
import { Field } from '@/shared/components/forms/Field';
import { useForm } from '@/shared/hooks/forms/useForm';
import { notify } from '@/shared/services/toast';
import { CreateDomainSchema } from '@/modules/domains/contracts/domain';
import type { FieldBinding } from '@/shared/contracts/form';
import type {
    Domain,
    CreateDomainInput,
    UpdateDomainInput,
} from '@/modules/domains/contracts/domain';

interface DomainFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    domain: Domain | null;
    onCreate: (input: CreateDomainInput) => Promise<Domain>;
    onUpdate: (id: string, input: UpdateDomainInput) => Promise<Domain>;
}

const EMPTY: CreateDomainInput = {
    name: '',
    comment: '',
    maxUsers: -1,
    maxAliases: -1,
    maxQuotaBytes: 0,
    signupEnabled: false,
};

function NumberField({
    label,
    hint,
    binding,
    disabled,
}: {
    label: string;
    hint?: string;
    binding: FieldBinding<number>;
    disabled?: boolean;
}) {
    return (
        <div className='flex flex-col gap-1'>
            <span className='text-sm'>{label}</span>
            <input
                type='number'
                className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                value={Number.isFinite(binding.value) ? binding.value : ''}
                onChange={(e) =>
                    binding.onChange(e.target.value === '' ? 0 : Number(e.target.value))
                }
                onBlur={binding.onBlur}
                disabled={disabled}
            />
            {hint && <span className='text-xs text-muted-foreground'>{hint}</span>}
            {binding.isInvalid && binding.errorMessage && (
                <span className='text-xs text-[var(--danger)]'>{binding.errorMessage}</span>
            )}
        </div>
    );
}

export const DomainFormDialog = ({
    open,
    onOpenChange,
    domain,
    onCreate,
    onUpdate,
}: DomainFormDialogProps) => {
    const isEdit = Boolean(domain);

    const form = useForm({
        schema: CreateDomainSchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            if (domain) {
                await onUpdate(domain.name, {
                    comment: values.comment,
                    maxUsers: values.maxUsers,
                    maxAliases: values.maxAliases,
                    maxQuotaBytes: values.maxQuotaBytes,
                    signupEnabled: values.signupEnabled,
                });
                notify.success('Dominio actualizado.');
            } else {
                await onCreate(values);
                notify.success('Dominio creado.');
            }
            onOpenChange(false);
        },
    });

    useEffect(() => {
        if (!open) return;
        if (domain) {
            // Limpia errores y touched de la apertura anterior.
            form.reset();
            form.setValues({
                name: domain.name,
                comment: domain.comment ?? '',
                maxUsers: domain.maxUsers,
                maxAliases: domain.maxAliases,
                maxQuotaBytes: domain.maxQuotaBytes,
                signupEnabled: domain.signupEnabled,
            });
        } else {
            form.reset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, domain]);

    const signup = form.field('signupEnabled');

    return (
        <CrudFormDialog
            isOpen={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            title={{ create: 'Nuevo dominio', edit: 'Editar dominio' }}
        >
            {isEdit ? (
                <div className='rounded-md border border-border bg-muted-surface/40 px-3 py-2 text-sm'>
                    FQDN: <span className='font-medium'>{domain?.name}</span>
                </div>
            ) : (
                <Field form={form} name='name' label='FQDN' placeholder='example.com' />
            )}
            <Field form={form} name='comment' label='Comentario' placeholder='Opcional' />
            <div className='grid grid-cols-2 gap-4'>
                <NumberField
                    label='Máx. usuarios'
                    hint='-1 = ilimitado'
                    binding={form.field('maxUsers')}
                    disabled={form.submitting}
                />
                <NumberField
                    label='Máx. alias'
                    hint='-1 = ilimitado'
                    binding={form.field('maxAliases')}
                    disabled={form.submitting}
                />
            </div>
            <NumberField
                label='Cuota máx. (bytes)'
                hint='0 = ilimitado'
                binding={form.field('maxQuotaBytes')}
                disabled={form.submitting}
            />
            <label className='flex items-center justify-between gap-3'>
                <span className='flex flex-col'>
                    <span className='text-sm'>Registro público</span>
                    <span className='text-xs text-muted-foreground'>
                        Permite que nuevos usuarios se registren.
                    </span>
                </span>
                <input
                    type='checkbox'
                    checked={signup.value}
                    onChange={(e) => signup.onChange(e.target.checked)}
                    disabled={form.submitting}
                />
            </label>
        </CrudFormDialog>
    );
};
