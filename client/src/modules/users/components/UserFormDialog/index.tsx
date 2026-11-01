import { useEffect, useState } from 'react';
import { Button, ScrollShadow, Switch } from '@heroui/react';
import { useForm } from '@/shared/hooks/forms/useForm';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';
import { Modal } from '@/shared/components/overlay/Modal';
import { parseCommaList } from '@/shared/utils/csv';
import { notify } from '@/shared/services/toast';
import { useSession } from '@/shared/hooks/routing/useSession';
import { createUserSchema, updateUserSchema } from '@/modules/users/contracts/user';
import type { ReactNode } from 'react';
import type { FormApi } from '@/shared/contracts/form';
import type {
    User,
    CreateUserInput,
    CreateUserPayload,
    UpdateUserInput,
} from '@/modules/users/contracts/user';

interface UserFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: User | null;
    onCreate: (input: CreateUserPayload) => Promise<User>;
    onUpdate: (email: string, input: UpdateUserInput) => Promise<User>;
}

type Schema = typeof createUserSchema;

const EMPTY: CreateUserInput = {
    email: '',
    rawPassword: '',
    comment: '',
    quotaBytes: undefined,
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
    replySubject: '',
    replyBody: '',
    replyStartdate: undefined,
    replyEnddate: undefined,
    displayedName: '',
    spamEnabled: true,
    spamMarkAsRead: false,
    spamThreshold: undefined,
};

// Interruptor booleano enlazado a través del render-prop de Field.
const BoolField = ({
    form,
    name,
    children,
}: {
    form: FormApi<Schema>;
    name: keyof CreateUserInput & string;
    children: ReactNode;
}) => (
    <Field form={form} name={name}>
        {(b) => (
            <Switch isSelected={Boolean(b.value)} onChange={b.onChange}>
                <Switch.Content>
                    <Switch.Control>
                        <Switch.Thumb />
                    </Switch.Control>
                    {children}
                </Switch.Content>
            </Switch>
        )}
    </Field>
);

// Campo numérico: input de texto que coerciona a number | undefined (vacío = undefined).
const NumberField = ({
    form,
    name,
    label,
    hint,
    min,
    max,
}: {
    form: FormApi<Schema>;
    name: keyof CreateUserInput & string;
    label: string;
    hint?: string;
    min?: number;
    max?: number;
}) => (
    <Field form={form} name={name}>
        {(b) => (
            <div className='flex flex-col gap-1'>
                <span className='text-sm'>{label}</span>
                <input
                    type='number'
                    min={min}
                    max={max}
                    className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                    value={typeof b.value === 'number' ? String(b.value) : ''}
                    onChange={(e) => b.onChange(e.target.value === '' ? undefined : Number(e.target.value))}
                    onBlur={b.onBlur}
                />
                {hint ? <span className='text-xs text-muted-foreground'>{hint}</span> : null}
                {b.errorMessage ? <span className='text-xs text-[var(--danger)]'>{b.errorMessage}</span> : null}
            </div>
        )}
    </Field>
);

// Campo de fecha (YYYY-MM-DD): vacío se envía como undefined para no romper el regex.
const DateField = ({
    form,
    name,
    label,
}: {
    form: FormApi<Schema>;
    name: keyof CreateUserInput & string;
    label: string;
}) => (
    <Field form={form} name={name}>
        {(b) => (
            <div className='flex flex-col gap-1'>
                <span className='text-sm'>{label}</span>
                <input
                    type='date'
                    className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                    value={typeof b.value === 'string' ? b.value : ''}
                    onChange={(e) => b.onChange(e.target.value || undefined)}
                    onBlur={b.onBlur}
                />
                {b.errorMessage ? <span className='text-xs text-[var(--danger)]'>{b.errorMessage}</span> : null}
            </div>
        )}
    </Field>
);

const SectionHeading = ({ children }: { children: ReactNode }) => (
    <h3 className='border-b border-border pb-1 text-sm font-semibold text-muted-foreground'>{children}</h3>
);

export const UserFormDialog = ({ open, onOpenChange, user, onCreate, onUpdate }: UserFormDialogProps) => {
    const isEdit = Boolean(user);
    // El servidor responde 403 si un manager de dominio envía globalAdmin, aunque sea false.
    const { isGlobalAdmin } = useSession();
    const [forwardText, setForwardText] = useState('');

    // En alta se valida con createUserSchema (rawPassword obligatorio + refine de reenvío);
    // en edición con updateUserSchema (todo opcional, sin refine — igual que el flujo previo).
    const schema = (isEdit ? (updateUserSchema as unknown) : createUserSchema) as Schema;

    const form = useForm<Schema>({
        schema,
        initialValues: EMPTY,
        onSubmit: async (values) => {
            if (user) {
                const { email: _email, rawPassword, globalAdmin, ...rest } = values;
                const input: UpdateUserInput = {
                    ...rest,
                    // Siempre presentes: si se omiten no hay forma de vaciarlas.
                    replyStartdate: rest.replyStartdate ?? null,
                    replyEnddate: rest.replyEnddate ?? null,
                    ...(rawPassword ? { rawPassword } : {}),
                    ...(isGlobalAdmin ? { globalAdmin } : {}),
                };
                await onUpdate(user.email, input);
                notify.success('Usuario actualizado.');
            } else {
                const { globalAdmin: _globalAdmin, ...rest } = values;
                await onCreate(isGlobalAdmin ? values : rest);
                notify.success('Usuario creado.');
            }
            onOpenChange(false);
        },
    });

    const onForwardChange = (value: string) => {
        setForwardText(value);
        form.setValues({ forwardDestination: parseCommaList(value) });
    };

    useEffect(() => {
        if (!open) return;
        if (user) {
            // Limpia errores y touched de la apertura anterior.
            form.reset();
            form.setValues({
                email: user.email,
                rawPassword: '',
                comment: user.comment ?? '',
                quotaBytes: user.quotaBytes,
                globalAdmin: user.globalAdmin,
                enabled: user.enabled,
                changePwNextLogin: user.changePwNextLogin,
                enableImap: user.enableImap,
                enablePop: user.enablePop,
                allowSpoofing: user.allowSpoofing,
                forwardEnabled: user.forwardEnabled,
                forwardDestination: user.forwardDestination,
                forwardKeep: user.forwardKeep,
                replyEnabled: user.replyEnabled,
                replySubject: user.replySubject ?? '',
                replyBody: user.replyBody ?? '',
                replyStartdate: user.replyStartdate ?? undefined,
                replyEnddate: user.replyEnddate ?? undefined,
                displayedName: user.displayedName ?? '',
                spamEnabled: user.spamEnabled,
                spamMarkAsRead: user.spamMarkAsRead,
                spamThreshold: user.spamThreshold,
            });
            setForwardText(user.forwardDestination.join(', '));
        } else {
            form.reset();
            setForwardText('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, user]);

    return (
        <Modal isOpen={open} onClose={() => !form.submitting && onOpenChange(false)} size='lg'>
            <div className='space-y-4'>
                <h2 className='text-lg font-semibold'>{isEdit ? 'Editar usuario' : 'Nuevo usuario'}</h2>
                <ScrollShadow hideScrollBar className='max-h-[70vh] pr-1'>
                    <Form form={form} className='space-y-6'>
                        <section className='space-y-4'>
                            <SectionHeading>Cuenta</SectionHeading>
                            {isEdit ? (
                                <div className='rounded-md border border-border bg-muted-surface/40 px-3 py-2 text-sm'>
                                    Email: <span className='font-medium'>{user?.email}</span>
                                </div>
                            ) : (
                                <Field form={form} name='email' label='Email' type='email' placeholder='usuario@example.com' />
                            )}
                            <Field
                                form={form}
                                name='rawPassword'
                                label='Contraseña'
                                type='password'
                                placeholder={isEdit ? 'Dejar vacío para no cambiar' : ''}
                            />
                            <Field form={form} name='displayedName' label='Nombre mostrado' placeholder='Opcional' />
                            <Field form={form} name='comment' label='Comentario' placeholder='Opcional' />
                            <NumberField form={form} name='quotaBytes' label='Cuota (bytes)' hint='0 = ilimitado' min={0} />
                            <div className='grid grid-cols-2 gap-3'>
                                <BoolField form={form} name='enabled'>Activo</BoolField>
                                <BoolField form={form} name='enableImap'>IMAP</BoolField>
                                <BoolField form={form} name='enablePop'>POP3</BoolField>
                                <BoolField form={form} name='allowSpoofing'>Permitir spoofing</BoolField>
                                <BoolField form={form} name='changePwNextLogin'>Forzar cambio de contraseña</BoolField>
                                {isGlobalAdmin ? (
                                    <BoolField form={form} name='globalAdmin'>Admin global</BoolField>
                                ) : null}
                            </div>
                        </section>

                        <section className='space-y-4'>
                            <SectionHeading>Reenvío</SectionHeading>
                            <BoolField form={form} name='forwardEnabled'>Activar reenvío</BoolField>
                            <div className='flex flex-col gap-1'>
                                <span className='text-sm'>Destinos de reenvío</span>
                                <input
                                    className='h-10 rounded-md border border-border bg-transparent px-3 text-sm outline-none focus:border-foreground'
                                    placeholder='alguien@example.com, otro@example.com'
                                    value={forwardText}
                                    onChange={(e) => onForwardChange(e.target.value)}
                                />
                                <span className='text-xs text-muted-foreground'>Lista de emails separada por comas.</span>
                                {form.errors.forwardDestination ? (
                                    <span className='text-xs text-[var(--danger)]'>{form.errors.forwardDestination}</span>
                                ) : null}
                            </div>
                            <BoolField form={form} name='forwardKeep'>Conservar copia local</BoolField>
                        </section>

                        <section className='space-y-4'>
                            <SectionHeading>Respuesta automática</SectionHeading>
                            <BoolField form={form} name='replyEnabled'>Activar respuesta automática</BoolField>
                            <Field form={form} name='replySubject' label='Asunto' placeholder='Opcional' />
                            <Field form={form} name='replyBody' label='Mensaje' placeholder='Opcional' />
                            <div className='grid grid-cols-2 gap-3'>
                                <DateField form={form} name='replyStartdate' label='Desde' />
                                <DateField form={form} name='replyEnddate' label='Hasta' />
                            </div>
                        </section>

                        <section className='space-y-4'>
                            <SectionHeading>Spam</SectionHeading>
                            <div className='grid grid-cols-2 gap-3'>
                                <BoolField form={form} name='spamEnabled'>Filtro de spam</BoolField>
                                <BoolField form={form} name='spamMarkAsRead'>Marcar spam como leído</BoolField>
                            </div>
                            <NumberField
                                form={form}
                                name='spamThreshold'
                                label='Umbral de spam'
                                hint='0 a 100'
                                min={0}
                                max={100}
                            />
                        </section>

                        <div className='flex justify-end gap-2 pt-2'>
                            <Button type='button' variant='ghost' onPress={() => onOpenChange(false)} isDisabled={form.submitting}>
                                Cancelar
                            </Button>
                            <Button type='submit' isPending={form.submitting}>
                                {isEdit ? 'Guardar' : 'Crear'}
                            </Button>
                        </div>
                    </Form>
                </ScrollShadow>
            </div>
        </Modal>
    );
};
