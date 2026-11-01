import { useState } from 'react';
import { Button, Input, Label, TextField } from '@heroui/react';
import { ShieldCheck, TriangleAlert, X } from 'lucide-react';
import { Modal } from '@/shared/components/overlay/Modal';
import { Field } from '@/shared/components/forms/Field';
import { Form } from '@/shared/components/forms/Form';
import { useForm } from '@/shared/hooks/forms/useForm';
import { notify } from '@/shared/services/toast';
import { ApiError } from '@/shared/services/ApiError';
import { SignInSchema } from '@/modules/auth/contracts/auth';
import type { OpenAccount } from '@/modules/auth/contracts/auth';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useAccountDialog } from '@/modules/auth/store/accountDialog';
import { closeAccount, signIn } from '@/modules/auth/services/session';

// "Añadir otra cuenta" y "Vuelve a entrar en esta cuenta". Iniciar sesión aquí no
// cierra ninguna de las cuentas abiertas: la nueva queda activa y las demás siguen.
export function AccountLoginDialog() {
    const mode = useAccountDialog((s) => s.mode);
    const close = useAccountDialog((s) => s.close);
    const accounts = useAuthStore((s) => s.accounts);
    const [busy, setBusy] = useState(false);

    const reauth =
        mode?.type === 'reauth' ? accounts.find((a) => a.slot === mode.slot) : undefined;
    const open = mode?.type === 'add' || Boolean(reauth);

    return (
        <Modal isOpen={open} onClose={() => !busy && close()} size='sm'>
            {open ? (
                <AccountLoginForm
                    // Formulario nuevo en cada apertura: sin restos del intento anterior.
                    key={reauth ? `reauth-${reauth.slot}` : 'add'}
                    reauth={reauth}
                    accounts={accounts}
                    onBusy={setBusy}
                    onDone={close}
                />
            ) : null}
        </Modal>
    );
}

interface AccountLoginFormProps {
    reauth: OpenAccount | undefined;
    accounts: OpenAccount[];
    onBusy: (busy: boolean) => void;
    onDone: () => void;
}

function AccountLoginForm({ reauth, accounts, onBusy, onDone }: AccountLoginFormProps) {
    const activeEmail = useAuthStore((s) => s.user?.email);
    const [removing, setRemoving] = useState(false);

    const form = useForm({
        schema: SignInSchema,
        initialValues: { email: reauth?.email ?? '', password: '' },
        onSubmit: async (values) => {
            const email = values.email.trim().toLowerCase();
            const open = accounts.find((a) => a.email.toLowerCase() === email);
            if (!reauth && open && !open.expired) {
                throw new Error('Esa cuenta ya está abierta. Cámbiate a ella desde la lista.');
            }
            onBusy(true);
            try {
                await signIn({ email, password: values.password });
            } catch (err) {
                if (err instanceof ApiError && err.status === 401) {
                    throw new Error('Email o contraseña incorrectos.');
                }
                throw err;
            } finally {
                onBusy(false);
            }
            notify.success(
                reauth || open
                    ? `Volviste a entrar en ${email}`
                    : `Añadiste ${email}. Las demás siguen abiertas`,
            );
            onDone();
        },
    });

    const remove = async () => {
        if (!reauth) return;
        setRemoving(true);
        onBusy(true);
        try {
            await closeAccount(reauth.slot);
            notify.success(`Quitaste ${reauth.email}`);
            onDone();
        } catch {
            notify.error('No se pudo quitar la cuenta.');
        } finally {
            setRemoving(false);
            onBusy(false);
        }
    };

    const pending = form.submitting || removing;

    return (
        <div className='space-y-4'>
            <div className='flex items-start justify-between gap-3'>
                <div className='space-y-1'>
                    <h2 className='text-lg font-semibold'>
                        {reauth ? 'Vuelve a entrar en esta cuenta' : 'Añadir otra cuenta'}
                    </h2>
                    {reauth ? null : (
                        <p className='text-sm text-muted-foreground'>
                            Seguirás conectado en {activeEmail ?? 'tu cuenta'} y en el resto de
                            cuentas abiertas.
                        </p>
                    )}
                </div>
                <Button
                    isIconOnly
                    variant='ghost'
                    size='sm'
                    aria-label='Cerrar'
                    onPress={onDone}
                    isDisabled={pending}
                >
                    <X className='size-4' />
                </Button>
            </div>

            {reauth ? (
                <p className='flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-foreground dark:bg-amber-950/60'>
                    <TriangleAlert className='mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400' />
                    <span>
                        La sesión de {reauth.email} caducó. Tus otras cuentas siguen abiertas.
                    </span>
                </p>
            ) : null}

            <Form form={form} className='space-y-4'>
                {reauth ? (
                    <TextField value={reauth.email} isReadOnly fullWidth>
                        <Label>Email</Label>
                        <Input className='text-muted-foreground' />
                    </TextField>
                ) : (
                    <Field
                        form={form}
                        name='email'
                        label='Email'
                        type='email'
                        placeholder='otra@tudominio.com'
                        autoComplete='off'
                    />
                )}
                <Field
                    form={form}
                    name='password'
                    label='Contraseña'
                    type='password'
                    placeholder='••••••••'
                    autoComplete={reauth ? 'current-password' : 'off'}
                />

                {reauth ? null : (
                    <p className='flex items-start gap-2 rounded-lg bg-muted-surface px-3 py-2 text-xs text-muted-foreground'>
                        <ShieldCheck className='mt-0.5 size-3.5 shrink-0' />
                        <span>
                            Mismo límite de intentos que el inicio de sesión normal. La
                            contraseña no se guarda en el navegador.
                        </span>
                    </p>
                )}

                <div className='flex justify-end gap-2 pt-1'>
                    {reauth ? (
                        <Button
                            type='button'
                            variant='ghost'
                            onPress={() => void remove()}
                            isPending={removing}
                            isDisabled={pending}
                        >
                            Quitar cuenta
                        </Button>
                    ) : (
                        <Button type='button' variant='ghost' onPress={onDone} isDisabled={pending}>
                            Cancelar
                        </Button>
                    )}
                    <Button type='submit' isPending={form.submitting} isDisabled={removing}>
                        {reauth ? 'Entrar' : 'Iniciar sesión'}
                    </Button>
                </div>
            </Form>
        </div>
    );
}
