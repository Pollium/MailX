import AuthLayout from '@/modules/auth/components/AuthLayout';
import PasswordForm from '@/modules/settings/components/PasswordForm';
import { loadAccounts, logout } from '@/modules/auth/services/session';

const ForcePasswordChange = () => (
    <AuthLayout
        title='Elige una contraseña nueva'
        subtitle='Quien administra el servidor pidió que la cambies antes de seguir.'
        footnote={<button type='button' onClick={() => void logout()} className='underline-offset-2 hover:text-foreground hover:underline'>Cerrar sesión</button>}
    >
        <PasswordForm submitLabel='Guardar y seguir' onDone={() => void loadAccounts()} />
    </AuthLayout>
);

export default ForcePasswordChange;
