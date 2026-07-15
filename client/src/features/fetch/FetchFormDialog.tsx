import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createFetchSchema } from '@/shared';
import type {
    CreateFetchInput,
    Fetch,
    FetchProtocol,
    UpdateFetchInput,
} from '@/shared';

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
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import { FormNumberField, FormTextField } from '@/components/ui/form-fields';
import { useCreateFetch, useUpdateFetch } from '@/features/fetch/api';

interface FetchFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    fetch?: Fetch | null;
    defaultUserEmail?: string;
    lockUserEmail?: boolean;
}

const EMPTY_VALUES: CreateFetchInput = {
    userEmail: '',
    protocol: 'imap',
    host: '',
    port: 993,
    tls: true,
    username: '',
    password: '',
    keep: false,
    scan: false,
    folders: [],
};

export function FetchFormDialog({
    open,
    onOpenChange,
    fetch,
    defaultUserEmail,
    lockUserEmail,
}: FetchFormDialogProps) {
    const isEdit = Boolean(fetch);
    const createMutation = useCreateFetch();
    const updateMutation = useUpdateFetch();

    const [foldersText, setFoldersText] = React.useState('');

    const resolver = React.useMemo(
        () =>
            zodResolver(
                isEdit ? createFetchSchema.partial({ password: true }) : createFetchSchema,
            ) as never,
        [isEdit],
    );

    const form = useForm<CreateFetchInput>({
        resolver,
        defaultValues: EMPTY_VALUES,
    });

    useResetOnOpen(open, [fetch, defaultUserEmail], () => {
        if (fetch) {
            form.reset({
                userEmail: fetch.userEmail,
                protocol: fetch.protocol,
                host: fetch.host,
                port: fetch.port,
                tls: fetch.tls,
                username: fetch.username,
                password: '',
                keep: fetch.keep,
                scan: fetch.scan,
                folders: fetch.folders,
            });
            setFoldersText(fetch.folders.join(', '));
        } else {
            form.reset({ ...EMPTY_VALUES, userEmail: defaultUserEmail ?? '' });
            setFoldersText('');
        }
    });

    return (
        <CrudFormDialog
            open={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            isPending={createMutation.isPending || updateMutation.isPending}
            title={{ create: 'Nueva cuenta externa', edit: 'Editar cuenta externa' }}
            description={{
                create: 'Descarga el correo de una cuenta remota a un buzón local.',
                edit: 'Modifica los datos de la cuenta POP3/IMAP remota.',
            }}
            contentClassName="max-h-[90vh] overflow-y-auto"
            onSubmit={async (values) => {
                const payload: CreateFetchInput = {
                    ...values,
                    folders: parseCommaList(foldersText),
                };
                if (fetch) {
                    const { userEmail: _userEmail, password, ...rest } = payload;
                    const input: UpdateFetchInput = {
                        ...rest,
                        ...(password ? { password } : {}),
                    };
                    await updateMutation.mutateAsync({ id: fetch.id, input });
                    toast.success('Cuenta externa actualizada.');
                } else {
                    await createMutation.mutateAsync(payload);
                    toast.success('Cuenta externa creada.');
                }
            }}
        >
            <FormTextField
                control={form.control}
                name="userEmail"
                label="Buzón local (email)"
                placeholder="usuario@example.com"
                disabled={isEdit || lockUserEmail}
                description="Cuenta de Mailu donde se entregará el correo descargado."
            />
            {}
            <FormField
                control={form.control}
                name="protocol"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Protocolo</FormLabel>
                        <FormControl>
                            <div>
                                <SegmentedControl<FetchProtocol>
                                    value={field.value}
                                    onChange={field.onChange}
                                    options={[
                                        { value: 'imap', label: 'IMAP' },
                                        { value: 'pop3', label: 'POP3' },
                                    ]}
                                />
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <div className="grid grid-cols-[1fr_120px] gap-3">
                <FormTextField
                    control={form.control}
                    name="host"
                    label="Host"
                    placeholder="imap.example.com"
                />
                <FormNumberField
                    control={form.control}
                    name="port"
                    label="Puerto"
                />
            </div>
            <FormTextField
                control={form.control}
                name="username"
                label="Usuario remoto"
                placeholder="usuario"
            />
            <FormTextField
                control={form.control}
                name="password"
                label="Contraseña"
                type="password"
                placeholder={isEdit ? 'Dejar vacío para no cambiar' : ''}
            />
            {}
            <FormItem>
                <FormLabel>Carpetas</FormLabel>
                <FormControl>
                    <Input
                        placeholder="INBOX, Sent (opcional)"
                        value={foldersText}
                        onChange={(e) => setFoldersText(e.target.value)}
                    />
                </FormControl>
                <FormDescription>
                    Lista separada por comas. Vacío = solo INBOX.
                </FormDescription>
            </FormItem>
            {}
            <div className="grid grid-cols-3 gap-3">
                <FormField
                    control={form.control}
                    name="tls"
                    render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-md border p-3">
                            <FormLabel>TLS</FormLabel>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="keep"
                    render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-md border p-3">
                            <FormLabel title="Conservar copia en el servidor remoto">
                                Conservar
                            </FormLabel>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="scan"
                    render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-md border p-3">
                            <FormLabel title="Buscar carpetas nuevas">Escanear</FormLabel>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />
            </div>
        </CrudFormDialog>
    );
}
