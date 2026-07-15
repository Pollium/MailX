import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '@/auth/auth-context';
import { ForcePasswordChange } from '@/auth/ForcePasswordChange';
import { Spinner } from '@/components/ui/spinner';

export function ProtectedRoute() {
    const { status, mustChangePassword } = useAuth();

    if (status === 'loading') {
        return (
            <div className="flex h-screen items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

    if (status === 'unauthenticated') {
        return <Navigate to="/login" replace />;
    }

    if (mustChangePassword) {
        return <ForcePasswordChange />;
    }

    return <Outlet />;
}
