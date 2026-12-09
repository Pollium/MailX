import FormDialog from '@/shared/components/forms/FormDialog';
import TextInput from '@/shared/components/forms/TextInput';
import Tool from '@/shared/components/ui/Tool';
import { OpenAccount, SignInInput } from '@/modules/auth/contracts/auth';
import { signInCopy } from '@/modules/auth/i18n/errors';
import { closeAccount, signIn } from '@/modules/auth/services/session';
import { validateSignIn } from '@/modules/auth/utils/signInForm';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { useState } from 'react';

interface ReauthDialogProps{
    account: OpenAccount;
    onClose: () => void;
}

const ReauthDialog = ({ account, onClose }: ReauthDialogProps) => {
    const [removing, setRemoving] = useState(false);
    const form = useForm({
        initial: { email: account.email, password: '' },
        validate: validateSignIn,
        copy: signInCopy,
        fieldOf: { 'Auth::WrongCredentials': 'password' },
        submit: (input: SignInInput) => signIn(input),
        onDone: () => {
            notify.success(`Volviste a entrar en ${account.email}.`);
            onClose();
        }
    });

    const remove = async () => {
        setRemoving(true);
        try{
            await closeAccount(account.slot);
            notify.success(`Quitaste ${account.email}.`);
            onClose();
        }catch(error: unknown){
            notify.failure(error, signInCopy);
            setRemoving(false);
        }
    };

    return (
        <FormDialog
            isOpen
            title='Vuelve a entrar'
            width='sm'
            submitLabel='Entrar'
            busyLabel='Entrando…'
            submitting={form.submitting || removing}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
            actions={<Tool label='Quitar cuenta' isDisabled={form.submitting || removing} onPress={() => void remove()} />}
        >
            <p className='text-sm text-muted'>La sesión de {account.email} caducó. Tus otras cuentas siguen abiertas.</p>
            <TextInput {...form.field('email')} label='Email' isReadOnly />
            <TextInput {...form.field('password')} label='Contraseña' type='password' autoComplete='current-password' autoFocus />
        </FormDialog>
    );
};

export default ReauthDialog;
