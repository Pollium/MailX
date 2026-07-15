import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '@/shared/hooks/routing/useSession';

// Requiere rol global_admin (alternatives, relays, admins).
const GlobalAdminGuard = () => {
    const { isGlobalAdmin } = useSession();
    if (!isGlobalAdmin) return <Navigate to='/dashboard' replace />;
    return <Outlet />;
};

export default GlobalAdminGuard;
