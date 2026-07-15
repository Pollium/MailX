import { Outlet, useLocation } from 'react-router-dom';

import { AppRail } from '@/components/layout/AppRail';
import { AdminSidebar } from '@/components/layout/AdminSidebar';

export function AppShell() {
    const { pathname } = useLocation();
    const isMail = pathname === '/mail' || pathname.startsWith('/mail/');
    const isSettings = pathname.startsWith('/settings');
    const isFullBleed = isMail || isSettings;

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <AppRail />
            {isFullBleed ? (
                <main className="min-w-0 flex-1 overflow-hidden">
                    <Outlet />
                </main>
            ) : (
                <>
                    <AdminSidebar />
                    <main className="min-h-0 flex-1 overflow-auto">
                        <div className="mx-auto max-w-6xl p-6 lg:p-8">
                            <Outlet />
                        </div>
                    </main>
                </>
            )}
        </div>
    );
}
