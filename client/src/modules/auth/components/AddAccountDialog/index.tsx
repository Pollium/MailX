import FormDialog from '@/shared/components/forms/FormDialog';
import TextInput from '@/shared/components/forms/TextInput';
import { SignInInput } from '@/modules/auth/contracts/auth';
import { signInCopy } from '@/modules/auth/i18n/errors';
import { signIn } from '@/modules/auth/services/session';
import { useAuthStore } from '@/modules/auth/store/auth';
import { EMPTY_SIGN_IN, normalized, validateNewAccount } from '@/modules/auth/utils/signInForm';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface AddAccountDialogProps{
    onClose: () => void;
}

const AddAccountDialog = ({ onClose }: AddAccountDialogProps) => {
    const accounts = useAuthStore((state) => state.accounts);
    const activeEmail = useAuthStore((state) => state.user?.email);
    const form = useForm({
        initial: EMPTY_SIGN_IN,
        validate: validateNewAccount(accounts),
        copy: signInCopy,
        fieldOf: { 'Auth::WrongCredentials': 'password' },
        submit: (input: SignInInput) => signIn(normalized(input)),
        onDone: (_, input) => {
            notify.success(`Añadiste ${normalized(input).email}.`);
            onClose();
        }
    });

    return (
        <FormDialog isOpen title='Añadir otra cuenta' width='sm' submitLabel='Entrar' busyLabel='Entrando…' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit} onClose={onClose}>
            <p className='text-sm text-muted'>Seguirás conectado en {activeEmail ?? 'tu cuenta'} y en el resto de cuentas abiertas.</p>
            <TextInput {...form.field('email')} label='Email' type='email' placeholder='otra@tudominio.com' autoComplete='off' autoFocus />
            <TextInput {...form.field('password')} label='Contraseña' type='password' autoComplete='off' />
        </FormDialog>
    );
};

export default AddAccountDialog;
