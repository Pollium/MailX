import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createDomainSchema } from '@/shared';
import type { CreateDomainInput, Domain } from '@/shared';

import { CrudFormDialog } from '@/components/crud/CrudFormDialog';
import { useResetOnOpen } from '@/lib/form';
import {
    CommentField,
    FormNumberField,
    FormSwitchField,
    FormTextField,
} from '@/components/ui/form-fields';
import { useCreateDomain, useUpdateDomain } from '@/features/domains/api';

interface DomainFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    domain?: Domain | null;
}

const EMPTY_VALUES: CreateDomainInput = {
    name: '',
    comment: '',
    maxUsers: -1,
    maxAliases: -1,
    maxQuotaBytes: 0,
    signupEnabled: false,
};

export function DomainFormDialog({
    open,
    onOpenChange,
    domain,
}: DomainFormDialogProps) {
    const isEdit = Boolean(domain);
    const createMutation = useCreateDomain();
    const updateMutation = useUpdateDomain();

    const form = useForm<CreateDomainInput>({
        resolver: zodResolver(createDomainSchema),
        defaultValues: EMPTY_VALUES,
    });

    useResetOnOpen(open, [domain], () => {
        if (domain) {
            form.reset({
                name: domain.name,
                comment: domain.comment ?? '',
                maxUsers: domain.maxUsers,
                maxAliases: domain.maxAliases,
                maxQuotaBytes: domain.maxQuotaBytes,
                signupEnabled: domain.signupEnabled,
            });
        } else {
            form.reset(EMPTY_VALUES);
        }
    });

    return (
        <CrudFormDialog
            open={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            isPending={createMutation.isPending || updateMutation.isPending}
            title={{ create: 'Nuevo dominio', edit: 'Editar dominio' }}
            description={{
                create: 'Crea un nuevo dominio gestionado por Mailu.',
                edit: 'Modifica los límites y opciones del dominio.',
            }}
            onSubmit={async (values) => {
                if (domain) {
                    const { name: _name, ...rest } = values;
                    await updateMutation.mutateAsync({ id: domain.name, input: rest });
                    toast.success('Dominio actualizado.');
                } else {
                    await createMutation.mutateAsync(values);
                    toast.success('Dominio creado.');
                }
            }}
        >
            <FormTextField
                control={form.control}
                name="name"
                label="FQDN"
                placeholder="example.com"
                disabled={isEdit}
            />
            <CommentField control={form.control} />
            <div className="grid grid-cols-2 gap-4">
                <FormNumberField
                    control={form.control}
                    name="maxUsers"
                    label="Máx. usuarios"
                    description="-1 = ilimitado"
                />
                <FormNumberField
                    control={form.control}
                    name="maxAliases"
                    label="Máx. alias"
                    description="-1 = ilimitado"
                />
            </div>
            <FormNumberField
                control={form.control}
                name="maxQuotaBytes"
                label="Cuota máx. (bytes)"
                description="0 = ilimitado"
            />
            <FormSwitchField
                control={form.control}
                name="signupEnabled"
                label="Registro público"
                description="Permite que nuevos usuarios se registren."
            />
        </CrudFormDialog>
    );
}
