import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createManagerSchema } from '@/shared';
import type { CreateManagerInput } from '@/shared';

import { ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useAddManager, useManagers, useRemoveManager } from './api';

export function ManagersCard({ domain }: { domain: string }) {
    const { data: managers, isLoading } = useManagers(domain);
    const addMutation = useAddManager(domain);
    const removeMutation = useRemoveManager(domain);

    const form = useForm<CreateManagerInput>({
        resolver: zodResolver(createManagerSchema),
        defaultValues: { email: '' },
    });

    const onSubmit = async (values: CreateManagerInput) => {
        try {
            await addMutation.mutateAsync(values);
            toast.success(`${values.email} añadido como manager.`);
            form.reset({ email: '' });
        } catch (error) {
            if (error instanceof ApiClientError) {
                if (error.fields?.email) {
                    form.setError('email', { message: error.fields.email });
                }
                toast.error(error.message);
                return;
            }
            toast.error('No se pudo añadir el manager.');
        }
    };

    const onRemove = async (email: string) => {
        try {
            await removeMutation.mutateAsync(email);
            toast.success(`${email} ya no es manager.`);
        } catch (error) {
            const message =
                error instanceof ApiClientError
                    ? error.message
                    : 'No se pudo quitar el manager.';
            toast.error(message);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Managers</CardTitle>
                <CardDescription>
                    Usuarios con permiso para administrar este dominio.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex items-start gap-2"
                    >
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <Input placeholder="usuario@example.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={addMutation.isPending}>
                            {addMutation.isPending ? (
                                <Spinner />
                            ) : (
                                <UserPlus className="h-4 w-4" />
                            )}
                            Añadir
                        </Button>
                    </form>
                </Form>

                {isLoading ? (
                    <div className="flex h-20 items-center justify-center">
                        <Spinner className="h-5 w-5 text-muted-foreground" />
                    </div>
                ) : managers && managers.length > 0 ? (
                    <ul className="divide-y rounded-md border">
                        {managers.map((m) => (
                            <li
                                key={m.email}
                                className="flex items-center justify-between px-3 py-2"
                            >
                                <span className="text-sm">{m.email}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Quitar ${m.email}`}
                                    onClick={() => void onRemove(m.email)}
                                    disabled={removeMutation.isPending}
                                >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Este dominio no tiene managers asignados.
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
