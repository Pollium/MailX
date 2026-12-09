import AuthField from '@/modules/auth/components/AuthField';
import AuthShell from '@/modules/auth/components/AuthShell';
import Collapse from '@/shared/components/ui/Collapse';
import Reveal from '@/shared/components/ui/Reveal';
import { SignInInput } from '@/modules/auth/contracts/auth';
import { signInCopy } from '@/modules/auth/i18n/errors';
import { signIn } from '@/modules/auth/services/session';
import { normalized, readLastEmail, rememberEmail, validateSignIn } from '@/modules/auth/utils/signInForm';
import { Button } from '@heroui/react';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { FormEvent, useRef, useState } from 'react';

type Step = 'email' | 'password';

const SignIn = () => {
    const [lastEmail] = useState(readLastEmail);
    const [step, setStep] = useState<Step>(lastEmail === '' ? 'email' : 'password');
    const [isForgotten, setForgotten] = useState(false);
    const root = useRef<HTMLFormElement>(null);
    const form = useForm({
        initial: { email: lastEmail, password: '' },
        validate: validateSignIn,
        copy: signInCopy,
        fieldOf: { 'Auth::WrongCredentials': 'password' },
        submit: (input: SignInInput) => signIn(normalized(input)),
        onDone: (_, input) => rememberEmail(normalized(input).email)
    });

    const submit = (event: FormEvent) => {
        if(step === 'password') return form.handleSubmit(event);
        event.preventDefault();
        if(!form.validateField('email')) return;
        setStep('password');
        requestAnimationFrame(() => root.current?.querySelector<HTMLInputElement>('input[name="password"]')?.focus());
    };

    return (
        <AuthShell>
            <form ref={root} noValidate onSubmit={submit} className='flex flex-col'>
                <fieldset disabled={form.submitting} className='contents'>
                    <AuthField {...form.field('email')} label='Email' type='email' placeholder='Email' autoComplete='email' autoFocus={step === 'email'} isDisabled={form.submitting} />

                    <Reveal show={step === 'password'}>
                        <div className='flex flex-col'>
                            <AuthField
                                {...form.field('password')}
                                label='Contraseña'
                                labelAside={(
                                    <button type='button' onClick={() => setForgotten(!isForgotten)} className='text-xs text-muted transition-colors hover:text-foreground'>
                                        ¿La olvidaste?
                                    </button>
                                )}
                                type='password'
                                placeholder='Contraseña'
                                autoComplete='current-password'
                                autoFocus={step === 'password'}
                                isDisabled={form.submitting}
                            />
                            <Collapse show={isForgotten}>
                                <p className='pt-1.5 text-xs text-muted'>Pide a quien administra el servidor que la restablezca.</p>
                            </Collapse>
                        </div>
                    </Reveal>

                    <Button type='submit' fullWidth className='mt-4' isPending={form.submitting}>
                        {step === 'email' ? 'Continuar' : 'Entrar'}
                    </Button>
                </fieldset>
                {form.submitError === null ? null : <p role='alert' className='mt-3 text-sm text-danger'>{form.submitError}</p>}
            </form>
        </AuthShell>
    );
};

export default SignIn;
