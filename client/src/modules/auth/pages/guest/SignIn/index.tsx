import { Button } from '@heroui/react';
import { useSignInFlow } from '@/modules/auth/hooks/useSignInFlow';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';

const SignIn = () => {
    const { form } = useSignInFlow();

    return (
        <main className='flex min-h-dvh items-center justify-center bg-canvas p-4'>
            <section className='w-full max-w-sm'>
                <h1 className='mb-8 text-center text-xl font-semibold tracking-tight'>Sign in to Mailu</h1>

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
