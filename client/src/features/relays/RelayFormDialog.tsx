import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createRelaySchema } from '@/shared';
import type { CreateRelayInput, Relay } from '@/shared';

import { CrudFormDialog } from '@/components/crud/CrudFormDialog';
import { useResetOnOpen } from '@/lib/form';
import { CommentField, FormTextField } from '@/components/ui/form-fields';
import { useCreateRelay, useUpdateRelay } from '@/features/relays/api';

interface RelayFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    relay?: Relay | null;
}

const EMPTY_VALUES: CreateRelayInput = { name: '', smtp: '', comment: '' };

export function RelayFormDialog({
    open,
    onOpenChange,
    relay,
}: RelayFormDialogProps) {
    const isEdit = Boolean(relay);
    const createMutation = useCreateRelay();
    const updateMutation = useUpdateRelay();

    const form = useForm<CreateRelayInput>({
        resolver: zodResolver(createRelaySchema),
        defaultValues: EMPTY_VALUES,
    });

    useResetOnOpen(open, [relay], () => {
        if (relay) {
            form.reset({
                name: relay.name,
                smtp: relay.smtp ?? '',
                comment: relay.comment ?? '',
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
            title={{ create: 'Nuevo relay', edit: 'Editar relay' }}
            description={{
                create: 'Crea un nuevo relay gestionado por Mailu.',
                edit: 'Modifica el host SMTP y el comentario del relay.',
            }}
            onSubmit={async (values) => {
                if (relay) {
                    const { name: _name, ...rest } = values;
                    await updateMutation.mutateAsync({ id: relay.name, input: rest });
                    toast.success('Relay actualizado.');
                } else {
                    await createMutation.mutateAsync(values);
                    toast.success('Relay creado.');
                }
            }}
        >
            <FormTextField
                control={form.control}
                name="name"
                label="Dominio"
                placeholder="example.com"
                disabled={isEdit}
            />
            <FormTextField
                control={form.control}
                name="smtp"
                label="SMTP"
                placeholder="host:puerto opcional"
            />
            <CommentField control={form.control} />
        </CrudFormDialog>
    );
}
