import PasswordForm from '@/modules/settings/components/PasswordForm';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';

const ForcePasswordChange = () => {
    const { refetch, logout } = useAuthActions();

    return (
        <main className='flex min-h-dvh items-center justify-center bg-side p-4'>
            <section className='flex w-full max-w-sm flex-col gap-6'>
                <div className='flex flex-col gap-1'>
                    <h1 className='text-xl font-semibold tracking-tight'>Elige una contraseña nueva</h1>
                    <p className='text-sm text-muted'>Tu administrador pidió que la cambies antes de seguir.</p>
                </div>
                <PasswordForm submitLabel='Guardar y seguir' onDone={() => void refetch()} />
                <button type='button' onClick={() => void logout()} className='self-start text-xs text-muted hover:text-foreground'>
                    Cerrar sesión
                </button>
            </section>
        </main>
    );
};

export default ForcePasswordChange;
