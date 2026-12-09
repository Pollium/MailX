import AuthHeading from '@/modules/auth/components/AuthHeading';
import AuthShell from '@/modules/auth/components/AuthShell';
import PasswordForm from '@/modules/settings/components/PasswordForm';
import { loadAccounts, logout } from '@/modules/auth/services/session';

const ForcePasswordChange = () => (
    <AuthShell>
        <AuthHeading title='Elige una contraseña nueva'>Quien administra el servidor pidió que la cambies antes de seguir.</AuthHeading>
        <PasswordForm submitLabel='Guardar y seguir' onDone={() => void loadAccounts()} />
        <p className='mt-7 text-center text-xs text-muted'>
            <button type='button' onClick={() => void logout()} className='text-foreground hover:underline'>Cerrar sesión</button>
        </p>
    </AuthShell>
);

export default ForcePasswordChange;
