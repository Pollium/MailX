import ErrorBoundary from '@/shared/components/ErrorBoundary';
import { Outlet, useLocation } from 'react-router-dom';

const RouteErrorBoundary = () => {
    const { pathname } = useLocation();

    return (
        <ErrorBoundary resetKeys={[pathname]}>
            <Outlet />
        </ErrorBoundary>
    );
};

export default RouteErrorBoundary;
