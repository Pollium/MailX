import { Button } from '@heroui/react';
import { useLoginFlow } from '@/modules/auth/hooks/useLoginFlow';
import { Form } from '@/shared/components/forms/Form';
import { Field } from '@/shared/components/forms/Field';

// Panel decorativo (columna izquierda) — sin lógica.
function GradientPanel() {
    return (
        <div className='relative hidden overflow-hidden lg:block'>
            <style>{`
                @keyframes mailuDrift {
                    0%   { transform: translate3d(-4%, -2%, 0) scale(1.1) rotate(0deg); }
                    50%  { transform: translate3d(4%, 3%, 0) scale(1.2) rotate(8deg); }
                    100% { transform: translate3d(-4%, -2%, 0) scale(1.1) rotate(0deg); }
                }
            `}</style>
            <div className='absolute inset-0 bg-[#f6f7f9]' />
            <div
                aria-hidden
                className='absolute inset-[-20%] blur-[40px]'
                style={{
                    animation: 'mailuDrift 26s ease-in-out infinite',
                    background:
                        'radial-gradient(35% 35% at 25% 30%, rgba(16,163,127,0.55), transparent 60%),' +
                        'radial-gradient(40% 40% at 75% 25%, rgba(99,102,241,0.45), transparent 60%),' +
                        'radial-gradient(45% 45% at 70% 75%, rgba(236,72,153,0.40), transparent 60%),' +
                        'radial-gradient(40% 40% at 25% 80%, rgba(56,189,248,0.45), transparent 60%),' +
                        'radial-gradient(30% 30% at 50% 50%, rgba(253,224,71,0.35), transparent 60%)',
                }}
            />
            <div
                aria-hidden
                className='absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_50%,transparent_30%,rgba(255,255,255,0.35))]'
            />
            <div className='absolute left-12 top-12 flex items-center gap-2.5'>
                <span className='flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white/60 text-sm font-semibold text-black/80 backdrop-blur'>
                    M
                </span>
                <span className='text-[11px] font-medium uppercase tracking-[0.25em] text-black/55'>
                    Mailu
                </span>
            </div>
        </div>
    );
}

const SignIn = () => {
    const { form } = useLoginFlow();

    return (
        <main className='grid min-h-screen w-full bg-background lg:grid-cols-[1.05fr_1fr]'>
            <GradientPanel />

            <div className='relative flex flex-col justify-center px-6 py-12 sm:px-12'>
                <div className='mx-auto w-full max-w-sm'>
                    <div className='mb-8'>
                        <h1 className='text-3xl font-semibold tracking-tight'>Inicia sesión</h1>
                    </div>

                    <Form form={form} className='flex flex-col gap-5'>
                        <Field
                            form={form}
                            name='email'
                            label='Email'
                            type='email'
                            placeholder='tu@dominio.com'
                        />
                        <Field
                            form={form}
                            name='password'
                            label='Contraseña'
                            type='password'
                            placeholder='••••••••'
                        />

                        <Button
                            type='submit'
                            fullWidth
                            size='lg'
                            className='mt-2'
                            isPending={form.submitting}
                        >
                            Entrar
                        </Button>
                    </Form>
                </div>
            </div>
        </main>
    );
};

export default SignIn;
