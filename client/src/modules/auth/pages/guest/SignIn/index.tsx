import TextInput from '@/shared/components/forms/TextInput';
import { SignInInput } from '@/modules/auth/contracts/auth';
import { signInCopy } from '@/modules/auth/i18n/errors';
import { signIn } from '@/modules/auth/services/session';
import { EMPTY_SIGN_IN, normalized, validateSignIn } from '@/modules/auth/utils/signInForm';
import { useForm } from '@pollium/readable-react/forms/useForm';

const SignIn = () => {
    const form = useForm({
        initial: EMPTY_SIGN_IN,
        validate: validateSignIn,
        copy: signInCopy,
        fieldOf: { 'Auth::WrongCredentials': 'password' },
        submit: (input: SignInInput) => signIn(normalized(input))
    });

    return (
        <main className='flex min-h-dvh items-center justify-center bg-side px-4'>
            <form noValidate onSubmit={form.handleSubmit} className='flex w-full max-w-76 flex-col gap-4'>
                <div className='mb-4 flex flex-col items-center gap-1 text-center'>
                    <h1 className='text-xl font-medium tracking-tight'>Entra en Mailu</h1>
                    <p className='text-sm text-muted'>Correo y administración en un solo sitio.</p>
                </div>
                <TextInput {...form.field('email')} label='Email' type='email' placeholder='tu@dominio.com' autoComplete='email' autoFocus />
                <TextInput {...form.field('password')} label='Contraseña' type='password' autoComplete='current-password' />
                {form.submitError === null ? null : <p role='alert' className='text-xs text-danger'>{form.submitError}</p>}
                <button type='submit' disabled={form.submitting} className='mt-2 h-9 rounded-full bg-foreground text-sm font-medium text-panel transition-opacity hover:opacity-90 disabled:opacity-60'>
                    {form.submitting ? 'Entrando…' : 'Entrar'}
                </button>
            </form>
        </main>
    );
};

export default SignIn;
