import { object, string, pipe, minLength, nonEmpty, forward, check } from 'valibot';
import type { InferOutput } from 'valibot';
import { Button, Spinner, toast } from '@heroui/react';
import { MIN_PASSWORD_LEN } from '@/shared/config/constants';
import { alova } from '@/app/alova';
import { ApiError } from '@/shared/services/ApiError';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';
import { PasswordStrength } from '@/shared/components/ui/PasswordStrength';

const changePasswordFormSchema = pipe(
    object({
        currentPassword: pipe(string(), nonEmpty('La contraseña actual es obligatoria.')),
        newPassword: pipe(string(), minLength(MIN_PASSWORD_LEN, `Mínimo ${MIN_PASSWORD_LEN} caracteres`)),
        confirmPassword: pipe(string(), nonEmpty('Confirma la nueva contraseña.'))
    }),
    forward(
        check((input) => input.confirmPassword === input.newPassword, 'Las contraseñas no coinciden.'),
        ['confirmPassword']
    )
);

type ChangePasswordFormValues = InferOutput<typeof changePasswordFormSchema>;

interface PasswordChangeFormProps {
    submitLabel: string;
    onSuccess?: () => void | Promise<void>;
    fullWidthSubmit?: boolean;
    newPasswordDescription?: string;
}

export const PasswordChangeForm = ({
    submitLabel,
    onSuccess,
    fullWidthSubmit,
    newPasswordDescription
}: PasswordChangeFormProps) => {
    const form = useForm({
        schema: changePasswordFormSchema,
        initialValues: { currentPassword: '', newPassword: '', confirmPassword: '' } as ChangePasswordFormValues,
        onSubmit: async (values) => {
            const payload = {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword
            };

            try {
                // Reutiliza el endpoint existente de cambio de contraseña
                // (mismo path que features/settings/api.ts -> useChangePassword),
                // llamándolo directamente a través del cliente alova.
                await alova.Post<void>('/me/password', payload);
            } catch (err) {
                if (err instanceof ApiError && err.status === 403) {
                    const message = 'La contraseña actual no es correcta.';
                    toast.danger(message);
                    // Se re-lanza con `fields` para que useForm marque el campo.
                    throw new ApiError(err.status, message, err.code, {
                        currentPassword: message
                    });
                }
                if (err instanceof ApiError) {
                    toast.danger(err.message);
                    throw err;
                }
                toast.danger('No se pudo cambiar la contraseña.');
                throw err;
            }

            toast.success('Contraseña actualizada.');
            form.reset();
            await onSuccess?.();
        }
    });

    return (
        <Form form={form} className='space-y-4'>
            <Field
                form={form}
                name='currentPassword'
                type='password'
                label='Contraseña actual'
            />
            <div className='space-y-1.5'>
                <Field
                    form={form}
                    name='newPassword'
                    type='password'
                    label='Nueva contraseña'
                />
                <PasswordStrength password={form.values.newPassword} />
                {newPasswordDescription && (
                    <p className='text-sm text-muted-foreground'>{newPasswordDescription}</p>
                )}
            </div>
            <Field
                form={form}
                name='confirmPassword'
                type='password'
                label='Confirmar nueva contraseña'
            />
            <Button
                type='submit'
                variant='primary'
                fullWidth={fullWidthSubmit}
            >
                {form.submitting && <Spinner size='sm' />}
                {submitLabel}
            </Button>
        </Form>
    );
};
