import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createAlternativeSchema } from '@/shared';
import type { CreateAlternativeInput } from '@/shared';

import { CrudFormDialog } from '@/components/crud/CrudFormDialog';
import { FormTextField } from '@/components/ui/form-fields';
import { useCreateAlternative } from '@/features/alternatives/api';

interface AlternativeFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const EMPTY_VALUES: CreateAlternativeInput = { name: '', domain: '' };

export function AlternativeFormDialog({
    open,
    onOpenChange,
}: AlternativeFormDialogProps) {
    const createMutation = useCreateAlternative();

    const form = useForm<CreateAlternativeInput>({
        resolver: zodResolver(createAlternativeSchema),
        defaultValues: EMPTY_VALUES,
    });

    return (
        <CrudFormDialog
            open={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={false}
            isPending={createMutation.isPending}
            title="Nueva alternativa"
            description="Crea un dominio alternativo que apunta a un dominio primario."
            onSubmit={async (values) => {
                await createMutation.mutateAsync(values);
                toast.success('Alternativo creado.');
                form.reset(EMPTY_VALUES);
            }}
        >
            <FormTextField
                control={form.control}
                name="name"
                label="FQDN alternativo"
                placeholder="alt.example.com"
            />
            <FormTextField
                control={form.control}
                name="domain"
                label="Dominio primario"
                placeholder="example.com"
                description="Dominio existente al que apunta el alternativo."
            />
        </CrudFormDialog>
    );
}
