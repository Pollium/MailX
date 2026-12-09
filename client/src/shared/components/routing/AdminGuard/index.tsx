import { useSession } from '@/shared/hooks/routing/useSession';
import { Navigate, Outlet } from 'react-router-dom';

const AdminGuard = () => {
    const { hasPanelAccess } = useSession();

    return hasPanelAccess ? <Outlet /> : <Navigate to='/mail' replace />;
};

export default AdminGuard;
