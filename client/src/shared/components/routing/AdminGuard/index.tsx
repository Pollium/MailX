import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '@/shared/hooks/routing/useSession';

// Panel de administración: requiere hasPanelAccess (global_admin o domain_manager).
const AdminGuard = () => {
    const { hasPanelAccess } = useSession();
    if (!hasPanelAccess) return <Navigate to='/mail' replace />;
    return <Outlet />;
};

export default AdminGuard;
