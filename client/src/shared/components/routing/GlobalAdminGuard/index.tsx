import { useSession } from '@/shared/hooks/routing/useSession';
import { Navigate, Outlet } from 'react-router-dom';

const GlobalAdminGuard = () => {
    const { isGlobalAdmin } = useSession();

    return isGlobalAdmin ? <Outlet /> : <Navigate to='/dashboard' replace />;
};

export default GlobalAdminGuard;
