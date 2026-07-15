import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { changePasswordFormSchema } from '@/shared';
import type { ChangePasswordFormInput } from '@/shared';

import { ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PasswordStrength } from '@/components/ui/password-strength';
import { Spinner } from '@/components/ui/spinner';
import { useChangePassword } from '@/features/settings/api';

interface PasswordChangeFormProps {
    submitLabel: string;
    onSuccess?: () => void | Promise<void>;
    fullWidthSubmit?: boolean;
    newPasswordDescription?: string;
}

export function PasswordChangeForm({
    submitLabel,
    onSuccess,
    fullWidthSubmit,
    newPasswordDescription,
}: PasswordChangeFormProps) {
    const changePassword = useChangePassword();

    const form = useForm<ChangePasswordFormInput>({
        resolver: zodResolver(changePasswordFormSchema),
        defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    });

    const newPassword = form.watch('newPassword');

    const onSubmit = async (values: ChangePasswordFormInput) => {
        try {
            const { confirmPassword: _confirmPassword, ...payload } = values;
            await changePassword.mutateAsync(payload);
            toast.success('Contraseña actualizada.');
            form.reset();
            await onSuccess?.();
        } catch (err) {
            if (err instanceof ApiClientError) {
                if (err.status === 403) {
                    form.setError('currentPassword', {
                        message: 'La contraseña actual no es correcta.',
                    });
                    toast.error('La contraseña actual no es correcta.');
                    return;
                }
                toast.error(err.message);
                return;
            }
            toast.error('No se pudo cambiar la contraseña.');
        }
    };

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
            >
                <FormField
                    control={form.control}
                    name="currentPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Contraseña actual</FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    autoComplete="current-password"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="newPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nueva contraseña</FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    autoComplete="new-password"
                                    {...field}
                                />
                            </FormControl>
                            <PasswordStrength password={newPassword} />
                            {newPasswordDescription && (
                                <FormDescription>{newPasswordDescription}</FormDescription>
                            )}
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Confirmar nueva contraseña</FormLabel>
                            <FormControl>
                                <Input
                                    type="password"
                                    autoComplete="new-password"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button
                    type="submit"
                    className={fullWidthSubmit ? 'w-full' : undefined}
                    disabled={changePassword.isPending}
                >
                    {changePassword.isPending && <Spinner />}
                    {submitLabel}
                </Button>
            </form>
        </Form>
    );
}
