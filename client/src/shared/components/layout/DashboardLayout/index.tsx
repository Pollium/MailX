import { Fragment } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ScrollShadow } from '@heroui/react';
import { AccountSwitcher } from '@/shared/components/layout/AccountSwitcher';
import AdminNav from '@/shared/components/layout/AdminNav';
import SettingsNav from '@/shared/components/layout/SettingsNav';
import AppHeader from '@/shared/components/layout/AppHeader';
import SidebarToggle from '@/shared/components/layout/SidebarToggle';
import ThemeToggle from '@/shared/components/layout/ThemeToggle';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { isMailPath, useAccountHotkeys } from '@/modules/auth/hooks/useAccountSwitch';
import { useAccountUnreadPoller } from '@/modules/auth/hooks/useAccountUnreadPoller';
import { AccountLoginDialog } from '@/modules/auth/components/AccountLoginDialog';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useSidebarStore } from '@/shared/store/sidebar';
import { panelFor } from '@/shared/utils/routing/panelFor';

const DashboardLayout = () => {
    const { pathname } = useLocation();
    const { user, hasPanelAccess, isGlobalAdmin } = useSession();
    const { logout, logoutAll } = useAuthActions();
    const activeSlot = useAuthStore((state) => state.activeSlot);
    const collapsed = useSidebarStore((state) => state.collapsed);
    const panel = panelFor(pathname);
    const immersive = isMailPath(pathname);

    useAccountHotkeys();
    useAccountUnreadPoller();

    // Al cambiar de cuenta se vuelve a montar la página: sus datos, borradores y
    // selección eran de la cuenta anterior. Sin cuentas, ProtectedGuard lleva al login.
    const page = (
        <Fragment key={activeSlot ?? 'none'}>
            <Outlet />
        </Fragment>
    );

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
                                    <AccountSwitcher
                                        user={user}
                                        onLogout={logout}
                                        onLogoutAll={logoutAll}
                                        variant='compact'
                                    />
                                </>
                            }
                        />
                    )}

                    {immersive ? (
                        <main className='flex min-h-0 flex-1 flex-col overflow-hidden'>
                            {page}
                        </main>
                    ) : (
                        <ScrollShadow hideScrollBar className='min-h-0 flex-1'>
                            <main className='animate-enter'>
                                {page}
                            </main>
                        </ScrollShadow>
                    )}
                </div>
            </div>

            <AccountLoginDialog />
        </div>
    );
};

export default DashboardLayout;
