import { Outlet } from 'react-router-dom';
import { useSession } from '@/shared/hooks/routing/useSession';
import { ForcePasswordChange } from '@/modules/auth/components/ForcePasswordChange';

// Fuerza el cambio de contraseña antes de dejar entrar al resto de la app.
const PasswordChangeGate = () => {
    const { mustChangePassword } = useSession();
    if (mustChangePassword) return <ForcePasswordChange />;
    return <Outlet />;
};

export default PasswordChangeGate;
