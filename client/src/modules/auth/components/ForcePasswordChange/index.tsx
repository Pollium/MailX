import { ShieldAlert } from 'lucide-react';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
// PasswordChangeForm sigue siendo el componente shadcn durante la coexistencia;
// se migrará junto con el módulo settings (fase 04).
import { PasswordChangeForm } from '@/shared/components/ui/PasswordChangeForm';

export const ForcePasswordChange = () => {
    const { refetch, logout } = useAuthActions();

    return (
        <div className='flex min-h-screen items-center justify-center bg-background p-4'>
            <div className='w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm'>
                <div className='mb-4 flex flex-col items-center gap-2 text-center'>
                    <span className='flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950'>
                        <ShieldAlert className='h-5 w-5' />
                    </span>
                    <h1 className='text-lg font-semibold'>Cambia tu contraseña</h1>
                    <p className='text-sm text-muted-foreground'>
                        Por seguridad, debes establecer una nueva contraseña antes de continuar.
                    </p>
                </div>

                <PasswordChangeForm
                    submitLabel='Guardar y continuar'
                    fullWidthSubmit
                    onSuccess={() => refetch()}
                />

                <button
                    type='button'
                    onClick={() => void logout()}
                    className='mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground'
                >
                    Cerrar sesión
                </button>
            </div>
        </div>
    );
};
