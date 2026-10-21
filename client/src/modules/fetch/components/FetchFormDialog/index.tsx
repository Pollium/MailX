import { useEffect, useMemo, useState } from 'react';
import { object, optional, string } from 'valibot';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Field } from '@/shared/components/forms/Field';
import { CrudFormDialog } from '@/shared/components/crud/CrudFormDialog';
import { SegmentedControl } from '@/shared/components/ui/SegmentedControl';
import { parseCommaList } from '@/shared/utils/csv';
import { notify } from '@/shared/services/toast';
import { CreateFetchSchema } from '@/modules/fetch/contracts/fetch';
import type {
    Fetch,
    CreateFetchInput,
    UpdateFetchInput,
    FetchProtocol,
} from '@/modules/fetch/contracts/fetch';

interface FetchFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    fetch: Fetch | null;
    onCreate: (input: CreateFetchInput) => Promise<Fetch>;
    onUpdate: (id: number, input: UpdateFetchInput) => Promise<Fetch>;
}

const EMPTY: CreateFetchInput = {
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

const inputClass =
    'h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground';

export const FetchFormDialog = ({ open, onOpenChange, fetch, onCreate, onUpdate }: FetchFormDialogProps) => {
    const isEdit = Boolean(fetch);
    const [foldersText, setFoldersText] = useState('');

    // En edición la contraseña es opcional (vacío = no cambiar); en alta es obligatoria.
    const schema = useMemo(
        () =>
            isEdit
                ? object({ ...CreateFetchSchema.entries, password: optional(string()) })
                : CreateFetchSchema,
        [isEdit],
    );

    const form = useForm<typeof CreateFetchSchema>({
        schema: schema as typeof CreateFetchSchema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            const folders = parseCommaList(foldersText);
            if (fetch) {
                const input: UpdateFetchInput = {
                    protocol: values.protocol,
                    host: values.host,
                    port: values.port,
                    tls: values.tls,
                    username: values.username,
                    keep: values.keep,
                    scan: values.scan,
                    folders,
                    ...(values.password ? { password: values.password } : {}),
                };
                await onUpdate(fetch.id, input);
                notify.success('Cuenta externa actualizada.');
            } else {
                await onCreate({ ...values, folders });
                notify.success('Cuenta externa creada.');
            }
            onOpenChange(false);
        },
    });

    useEffect(() => {
        if (!open) return;
        if (fetch) {
            // Limpia errores y touched de la apertura anterior.
            form.reset();
            form.setValues({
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
            form.reset();
            setFoldersText('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, fetch]);

    return (
        <CrudFormDialog
            isOpen={open}
            onOpenChange={onOpenChange}
            form={form}
            isEdit={isEdit}
            title={{ create: 'Nueva cuenta externa', edit: 'Editar cuenta externa' }}
        >
            {isEdit ? (
                <div className='rounded-md border border-border bg-muted-surface/40 px-3 py-2 text-sm'>
                    Buzón local: <span className='font-medium'>{fetch?.userEmail}</span>
                </div>
            ) : (
                <Field
                    form={form}
                    name='userEmail'
                    label='Buzón local (email)'
                    type='email'
                    placeholder='usuario@example.com'
                />
            )}

            <Field form={form} name='protocol'>
                {(binding) => (
                    <div className='flex flex-col gap-1'>
                        <span className='text-sm'>Protocolo</span>
                        <SegmentedControl<FetchProtocol>
                            value={binding.value as FetchProtocol}
                            onChange={binding.onChange}
                            options={[
                                { value: 'imap', label: 'IMAP' },
                                { value: 'pop3', label: 'POP3' },
                            ]}
                        />
                    </div>
                )}
            </Field>

            <div className='grid grid-cols-[1fr_120px] gap-3'>
                <Field form={form} name='host' label='Host' placeholder='imap.example.com' />
                <Field form={form} name='port'>
                    {(binding) => (
                        <div className='flex flex-col gap-1'>
                            <span className='text-sm'>Puerto</span>
                            <input
                                type='number'
                                className={inputClass}
                                value={String(binding.value ?? '')}
                                onChange={(e) => binding.onChange(Number(e.target.value))}
                                onBlur={binding.onBlur}
                            />
                            {binding.isInvalid && (
                                <span className='text-xs text-[var(--danger)]'>{binding.errorMessage}</span>
                            )}
                        </div>
                    )}
                </Field>
            </div>

            <Field form={form} name='username' label='Usuario remoto' placeholder='usuario' />
            <Field
                form={form}
                name='password'
                label='Contraseña'
                type='password'
                placeholder={isEdit ? 'Dejar vacío para no cambiar' : ''}
            />

            <div className='flex flex-col gap-1'>
                <span className='text-sm'>Carpetas</span>
                <input
                    className={inputClass}
                    placeholder='INBOX, Sent (opcional)'
                    value={foldersText}
                    onChange={(e) => setFoldersText(e.target.value)}
                />
                <span className='text-xs text-muted-foreground'>Lista separada por comas. Vacío = solo INBOX.</span>
            </div>

            <div className='grid grid-cols-3 gap-3'>
                <Field form={form} name='tls'>
                    {(binding) => (
                        <label className='flex items-center justify-between rounded-md border border-border p-3 text-sm'>
                            <span>TLS</span>
                            <input
                                type='checkbox'
                                checked={Boolean(binding.value)}
                                onChange={(e) => binding.onChange(e.target.checked)}
                                onBlur={binding.onBlur}
                            />
                        </label>
                    )}
                </Field>
                <Field form={form} name='keep'>
                    {(binding) => (
                        <label
                            className='flex items-center justify-between rounded-md border border-border p-3 text-sm'
                            title='Conservar copia en el servidor remoto'
                        >
                            <span>Conservar</span>
                            <input
                                type='checkbox'
                                checked={Boolean(binding.value)}
                                onChange={(e) => binding.onChange(e.target.checked)}
                                onBlur={binding.onBlur}
                            />
                        </label>
                    )}
                </Field>
                <Field form={form} name='scan'>
                    {(binding) => (
                        <label
                            className='flex items-center justify-between rounded-md border border-border p-3 text-sm'
                            title='Buscar carpetas nuevas'
                        >
                            <span>Escanear</span>
                            <input
                                type='checkbox'
                                checked={Boolean(binding.value)}
                                onChange={(e) => binding.onChange(e.target.checked)}
                                onBlur={binding.onBlur}
                            />
                        </label>
                    )}
                </Field>
            </div>
        </CrudFormDialog>
    );
};
