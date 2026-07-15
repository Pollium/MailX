import { createBrowserRouter, Navigate } from 'react-router-dom';

import { useSession } from '@/shared/hooks/routing/useSession';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/app/DashboardPage';
import { DomainsPage } from '@/features/domains/DomainsPage';
import { DomainDetailPage } from '@/features/domains/DomainDetailPage';
import { UsersPage } from '@/features/users/UsersPage';
import { AdminsPage } from '@/features/admins/AdminsPage';
import { AliasesPage } from '@/features/aliases/AliasesPage';
import { AlternativesPage } from '@/features/alternatives/AlternativesPage';
import { RelaysPage } from '@/features/relays/RelaysPage';
import { TokensPage } from '@/features/tokens/TokensPage';
import { FetchPage } from '@/features/fetch/FetchPage';
import { MailPage } from '@/features/mail/MailPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

import SignIn from '@/modules/auth/pages/guest/SignIn';
import GuestGuard from '@/shared/components/routing/GuestGuard';
import ProtectedGuard from '@/shared/components/routing/ProtectedGuard';
import AdminGuard from '@/shared/components/routing/AdminGuard';
import GlobalAdminGuard from '@/shared/components/routing/GlobalAdminGuard';
import PasswordChangeGate from '@/modules/auth/components/PasswordChangeGate';
import RouteErrorBoundary from '@/shared/components/routing/RouteErrorBoundary';
import NotFound from '@/shared/components/routing/NotFound';

function HomeRedirect() {
    const { hasPanelAccess } = useSession();
    return <Navigate to={hasPanelAccess ? '/dashboard' : '/mail'} replace />;
}

// Mientras siga vivo el enrutado manual (el descubrimiento por carpetas llega en la
// fase 05), los guards se anidan como rutas de layout. Se conservan exactamente los
// tiers actuales: solo `admins` exige global_admin; el resto del panel exige
// hasPanelAccess; mail/settings solo requieren sesión.
export const router = createBrowserRouter(
    [
        {
            element: <RouteErrorBoundary />,
            children: [
                {
                    element: <GuestGuard />,
                    children: [{ path: '/login', element: <SignIn /> }],
                },
                {
                    element: <ProtectedGuard />,
                    children: [
                        {
                            element: <PasswordChangeGate />,
                            children: [
                                {
                                    element: <AppShell />,
                                    children: [
                                        { index: true, element: <HomeRedirect /> },
                                        { path: 'mail', element: <MailPage /> },
                                        { path: 'settings', element: <SettingsPage /> },
                                        {
                                            element: <AdminGuard />,
                                            children: [
                                                { path: 'dashboard', element: <DashboardPage /> },
                                                { path: 'domains', element: <DomainsPage /> },
                                                { path: 'domains/:name', element: <DomainDetailPage /> },
                                                { path: 'users', element: <UsersPage /> },
                                                { path: 'aliases', element: <AliasesPage /> },
                                                { path: 'alternatives', element: <AlternativesPage /> },
                                                { path: 'relays', element: <RelaysPage /> },
                                                { path: 'tokens', element: <TokensPage /> },
                                                { path: 'fetch', element: <FetchPage /> },
                                            ],
                                        },
                                        {
                                            element: <GlobalAdminGuard />,
                                            children: [
                                                { path: 'admins', element: <AdminsPage /> },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
                { path: '*', element: <NotFound /> },
            ],
        },
    ],
    {
        basename: '/admin',
    },
);
