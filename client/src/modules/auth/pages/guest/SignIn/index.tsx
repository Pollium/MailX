import { Button } from '@heroui/react';
import { useSignInFlow } from '@/modules/auth/hooks/useSignInFlow';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';

const SignIn = () => {
    const { form } = useSignInFlow();

    return (
        <main className='accent-solid flex min-h-dvh items-center justify-center bg-canvas p-4'>
            <section className='w-full max-w-sm'>
                <header className='mb-8 flex flex-col items-center gap-3 text-center'>
                    <span className='flex size-9 items-center justify-center rounded-xl border border-border bg-background text-sm font-semibold'>
                        M
                    </span>
                    <h1 className='text-xl font-semibold tracking-tight'>Sign in to Mailu</h1>
                </header>

                <Form form={form} className='flex flex-col gap-4'>
                    <Field
                        form={form}
                        name='email'
                        label='Email'
                        type='email'
                        placeholder='you@example.com'
                        autoComplete='email'
                    />
                    <Field
                        form={form}
                        name='password'
                        label='Password'
                        type='password'
                        placeholder='Password'
                        autoComplete='current-password'
                    />

                    <Button type='submit' fullWidth className='mt-2' isPending={form.submitting}>
                        Sign in
                    </Button>
                </Form>
            </section>
        </main>
    );
};

export default SignIn;
