import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { AppRail } from '@/shared/components/layout/AppRail';
import { AdminSidebar } from '@/shared/components/layout/AdminSidebar';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';

export function DashboardLayout() {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { user, hasPanelAccess, isGlobalAdmin } = useSession();
    const { logout } = useAuthActions();

    const isMail = pathname === '/mail' || pathname.startsWith('/mail/');
    const isSettings = pathname.startsWith('/settings');
    const isFullBleed = isMail || isSettings;

    const onLogout = async () => {
        await logout();
        navigate('/sign-in', { replace: true });
    };

    return (
        <div className='flex h-screen overflow-hidden bg-background'>
            <AppRail user={user} hasPanelAccess={hasPanelAccess} onLogout={onLogout} />
            {isFullBleed ? (
                <main className='min-w-0 flex-1 overflow-hidden'>
                    <Outlet />
                </main>
            ) : (
                <>
                    <AdminSidebar isGlobalAdmin={isGlobalAdmin} />
                    <main className='min-h-0 flex-1 overflow-auto'>
                        <div className='mx-auto max-w-6xl p-6 lg:p-8'>
                            <Outlet />
                        </div>
                    </main>
                </>
            )}
        </div>
    );
}
