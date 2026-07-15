import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createUserSchema } from '@/shared';
import type {
    CreateUserInput,
    UpdateUserInput,
    User,
} from '@/shared';

import { useAuth } from '@/auth/auth-context';
import { CrudFormDialog } from '@/components/crud/CrudFormDialog';
import { useResetOnOpen } from '@/lib/form';
import {
    CommentField,
    FormNumberField,
    FormSwitchField,
    FormTextField,
} from '@/components/ui/form-fields';
import { useCreateUser, useUpdateUser } from '@/features/users/api';

interface UserFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user?: User | null;
}

type UserFormValues = CreateUserInput;

const EMPTY_VALUES: UserFormValues = {
    email: '',
    rawPassword: '',
    comment: '',
    quotaBytes: 0,
    globalAdmin: false,
    enabled: true,
    changePwNextLogin: false,
    enableImap: true,
    enablePop: true,
    allowSpoofing: false,
    forwardEnabled: false,
    forwardDestination: [],
    forwardKeep: true,
    replyEnabled: false,
    spamEnabled: true,
    spamMarkAsRead: false,
};

export function UserFormDialog({
    open,
    onOpenChange,
    user,
}: UserFormDialogProps) {
    const isEdit = Boolean(user);
    const { user: actor } = useAuth();
    const canSetGlobalAdmin = actor?.role === 'global_admin';

    const createMutation = useCreateUser();
    const updateMutation = useUpdateUser();

    const resolver = React.useMemo(
        () =>
            zodResolver(
                isEdit
                    ? createUserSchema._def.schema.partial({ rawPassword: true })
                    : createUserSchema,
            ) as never,
        [isEdit],
    );

    const form = useForm<UserFormValues>({
        resolver,
        defaultValues: EMPTY_VALUES,
    });

    useResetOnOpen(open, [user], () => {
        if (user) {
            form.reset({
                ...EMPTY_VALUES,
                email: user.email,
                rawPassword: '',
                comment: user.comment ?? '',
                quotaBytes: user.quotaBytes,
                globalAdmin: user.globalAdmin,
                enabled: user.enabled,
                enableImap: user.enableImap,
                enablePop: user.enablePop,
                displayedName: user.displayedName ?? '',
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
            title={{ create: 'Nuevo usuario', edit: 'Editar usuario' }}
            description={{
                create: 'Crea una nueva cuenta de correo.',
                edit: 'Modifica los datos y opciones del usuario.',
            }}
            contentClassName="max-h-[90vh] overflow-y-auto"
            onSubmit={async (values) => {
                if (user) {
                    const { email: _email, rawPassword, ...rest } = values;
                    const input: UpdateUserInput = {
                        ...rest,
                        ...(rawPassword ? { rawPassword } : {}),
                    };
                    await updateMutation.mutateAsync({ id: user.email, input });
                    toast.success('Usuario actualizado.');
                } else {
                    await createMutation.mutateAsync(values);
                    toast.success('Usuario creado.');
                }
            }}
        >
            <FormTextField
                control={form.control}
                name="email"
                label="Email"
                placeholder="usuario@example.com"
                disabled={isEdit}
            />
            <FormTextField
                control={form.control}
                name="rawPassword"
                label="Contraseña"
                type="password"
                placeholder={isEdit ? 'Dejar vacío para no cambiar' : ''}
            />
            <FormTextField
                control={form.control}
                name="displayedName"
                label="Nombre mostrado"
                placeholder="Opcional"
            />
            <CommentField control={form.control} />
            <FormNumberField
                control={form.control}
                name="quotaBytes"
                label="Cuota (bytes)"
                description="0 = ilimitado"
            />
            <div className="grid grid-cols-2 gap-3">
                <FormSwitchField
                    control={form.control}
                    name="enabled"
                    label="Activo"
                />
                <FormSwitchField
                    control={form.control}
                    name="enableImap"
                    label="IMAP"
                />
                <FormSwitchField
                    control={form.control}
                    name="enablePop"
                    label="POP3"
                />
                <FormSwitchField
                    control={form.control}
                    name="changePwNextLogin"
                    label="Forzar cambio de contraseña"
                />
                {canSetGlobalAdmin && (
                    <FormSwitchField
                        control={form.control}
                        name="globalAdmin"
                        label="Admin global"
                    />
                )}
            </div>
        </CrudFormDialog>
    );
}
