import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ScrollShadow } from '@heroui/react';
import { AccountSwitcher } from '@/shared/components/layout/AccountSwitcher';
import AdminNav from '@/shared/components/layout/AdminNav';
import SettingsNav from '@/shared/components/layout/SettingsNav';
import AppHeader from '@/shared/components/layout/AppHeader';
import SidebarToggle from '@/shared/components/layout/SidebarToggle';
import ThemeToggle from '@/shared/components/layout/ThemeToggle';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { useSidebarStore } from '@/shared/store/sidebar';
import { panelFor } from '@/shared/utils/routing/panelFor';

const DashboardLayout = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { user, hasPanelAccess, isGlobalAdmin } = useSession();
    const { logout } = useAuthActions();
    const collapsed = useSidebarStore((state) => state.collapsed);
    const panel = panelFor(pathname);
    const immersive = pathname === '/mail' || pathname.startsWith('/mail/');

    const onLogout = async () => {
        await logout();
        navigate('/sign-in', { replace: true });
    };

    return (
        <div className='flex h-dvh bg-canvas text-foreground'>
            {immersive ? null : (
            <aside
                inert={collapsed}
                data-panel={panel}
                data-state={collapsed ? 'idle' : 'active'}
                className='app-sidebar hidden shrink-0 flex-col overflow-hidden lg:flex'
            >
                <div className='grid min-h-0 w-56 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] px-3 pb-3 pt-5'>
                    <AdminNav
                        active={panel === 'admin'}
                        hasPanelAccess={hasPanelAccess}
                        isGlobalAdmin={isGlobalAdmin}
                    />
                    <SettingsNav active={panel === 'settings'} />
                </div>
            </aside>
            )}

            <div className={immersive ? 'flex min-w-0 flex-1' : 'chrome-frame flex min-w-0 flex-1'}>
                <div
                    className={
                        immersive
                            ? 'flex min-w-0 flex-1 flex-col overflow-hidden bg-background'
                            : 'chrome-surface glass-surface flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--dashboard-surface)]'
                    }
                >
                    {immersive ? null : (
                        <AppHeader
                            leading={<SidebarToggle />}
                            trailing={
                                <>
                                    <ThemeToggle />
                                    <AccountSwitcher user={user} onLogout={onLogout} variant='compact' />
                                </>
                            }
                        />
                    )}

                    {immersive ? (
                        <main className='flex min-h-0 flex-1 flex-col overflow-hidden'>
                            <Outlet />
                        </main>
                    ) : (
                        <ScrollShadow hideScrollBar className='min-h-0 flex-1'>
                            <main className='animate-enter'>
                                <Outlet />
                            </main>
                        </ScrollShadow>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;
