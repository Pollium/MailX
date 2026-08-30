import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '@/shared/hooks/routing/useSession';
import RouteLoader from '@/shared/components/routing/RouteLoader';

const ProtectedGuard = () => {
    const { isLoading, isAuthenticated } = useSession();

    if (isLoading) return <RouteLoader />;
    if (!isAuthenticated) return <Navigate to='/sign-in' replace />;
    return <Outlet />;
};

export default ProtectedGuard;
