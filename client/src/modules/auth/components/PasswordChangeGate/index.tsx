import ForcePasswordChange from '@/modules/auth/components/ForcePasswordChange';
import { useSession } from '@/shared/hooks/routing/useSession';
import { Outlet } from 'react-router-dom';

const PasswordChangeGate = () => {
    const { mustChangePassword } = useSession();

    return mustChangePassword ? <ForcePasswordChange /> : <Outlet />;
};

export default PasswordChangeGate;
