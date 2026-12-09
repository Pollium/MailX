import PasswordInput from '@/shared/components/forms/PasswordInput';
import TextInput from '@/shared/components/forms/TextInput';
import AuthLayout from '@/modules/auth/components/AuthLayout';
import { SignInInput } from '@/modules/auth/contracts/auth';
import { signInCopy } from '@/modules/auth/i18n/errors';
import { signIn } from '@/modules/auth/services/session';
import { normalized, readLastEmail, rememberEmail, validateSignIn } from '@/modules/auth/utils/signInForm';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';

const SignIn = () => {
    const [lastEmail] = useState(readLastEmail);
    const form = useForm({
        initial: { email: lastEmail, password: '' },
        validate: validateSignIn,
        copy: signInCopy,
        fieldOf: { 'Auth::WrongCredentials': 'password' },
        submit: (input: SignInInput) => signIn(normalized(input)),
        onDone: (_, input) => rememberEmail(normalized(input).email)
    });

    return (
        <AuthLayout
            title='Inicia sesión'
            subtitle='Entra con tu cuenta de correo.'
            footnote='¿Olvidaste la contraseña? Pide a quien administra el servidor que la restablezca.'
        >
            <form noValidate onSubmit={form.handleSubmit} className='flex flex-col gap-4'>
                <TextInput {...form.field('email')} label='Email' type='email' size='lg' placeholder='tu@dominio.com' autoComplete='username' autoFocus={lastEmail === ''} />
                <PasswordInput {...form.field('password')} label='Contraseña' size='lg' autoComplete='current-password' autoFocus={lastEmail !== ''} />
                {form.submitError === null ? null : <p role='alert' className='rounded-md bg-danger/10 px-3 py-2 text-xs text-danger'>{form.submitError}</p>}
                <button type='submit' disabled={form.submitting} className='mt-1 flex h-10 items-center justify-center gap-2 rounded-lg bg-foreground text-sm font-medium text-panel transition-opacity hover:opacity-90 disabled:opacity-60'>
                    {form.submitting ? <LoaderCircle className='size-4 animate-spin' aria-hidden='true' /> : null}
                    {form.submitting ? 'Entrando…' : 'Entrar'}
                </button>
            </form>
        </AuthLayout>
    );
};

export default SignIn;
