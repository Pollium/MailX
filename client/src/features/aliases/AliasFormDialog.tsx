import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createAliasSchema } from '@/shared';
import type { Alias, CreateAliasInput } from '@/shared';

import { CrudFormDialog } from '@/components/crud/CrudFormDialog';
import { parseCommaList, useResetOnOpen } from '@/lib/form';
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    CommentField,
    FormSwitchField,
    FormTextField,
} from '@/components/ui/form-fields';
import { useCreateAlias, useUpdateAlias } from '@/features/aliases/api';

interface AliasFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    alias?: Alias | null;
}

const EMPTY_VALUES: CreateAliasInput = {
    email: '',
    destination: [],
    comment: '',
    wildcard: false,
};

export function AliasFormDialog({
    open,
    onOpenChange,
    alias,
}: AliasFormDialogProps) {
    const isEdit = Boolean(alias);
    const createMutation = useCreateAlias();
    const updateMutation = useUpdateAlias();

    const [destinationText, setDestinationText] = React.useState('');

    const form = useForm<CreateAliasInput>({
        resolver: zodResolver(createAliasSchema),
        defaultValues: EMPTY_VALUES,
    });

    useResetOnOpen(open, [alias], () => {
        if (alias) {
            form.reset({
                email: alias.email,
                destination: alias.destination,
                comment: alias.comment ?? '',
                wildcard: alias.wildcard,
            });
            setDestinationText(alias.destination.join(', '));
        } else {
            form.reset(EMPTY_VALUES);
            setDestinationText('');
        }
    });

    return (
        <CrudFormDialog
            open={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            isPending={createMutation.isPending || updateMutation.isPending}
            title={{ create: 'Nuevo alias', edit: 'Editar alias' }}
            description={{
                create: 'Crea un nuevo alias de correo.',
                edit: 'Modifica los destinos y opciones del alias.',
            }}
            onSubmit={async (values) => {
                if (alias) {
                    const { email: _email, ...rest } = values;
                    await updateMutation.mutateAsync({ id: alias.email, input: rest });
                    toast.success('Alias actualizado.');
                } else {
                    await createMutation.mutateAsync(values);
                    toast.success('Alias creado.');
                }
            }}
        >
            <FormTextField
                control={form.control}
                name="email"
                label="Email del alias"
                placeholder="ventas@example.com"
                disabled={isEdit}
            />
            {}
            <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Destinos</FormLabel>
                        <FormControl>
                            <Input
                                placeholder="user@example.com, otro@example.com"
                                value={destinationText}
                                onBlur={field.onBlur}
                                onChange={(e) => {
                                    const text = e.target.value;
                                    setDestinationText(text);
                                    field.onChange(parseCommaList(text));
                                }}
                            />
                        </FormControl>
                        <FormDescription>
                            Separa varios destinos con comas.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <CommentField control={form.control} />
            <FormSwitchField
                control={form.control}
                name="wildcard"
                label="Comodín"
                description="Captura cualquier dirección del patrón (wildcard)."
            />
        </CrudFormDialog>
    );
}
