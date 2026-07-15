import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

import { hasPanelAccess } from '@/shared';
import { LoginPage } from '@/auth/LoginPage';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { useAuth } from '@/auth/auth-context';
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

function HomeRedirect() {
    const { user } = useAuth();
    return <Navigate to={hasPanelAccess(user) ? '/dashboard' : '/mail'} replace />;
}

function AdminRoute({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    return hasPanelAccess(user) ? <>{children}</> : <Navigate to="/mail" replace />;
}

function GlobalAdminRoute({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    return user?.role === 'global_admin' ? (
        <>{children}</>
    ) : (
        <Navigate to="/dashboard" replace />
    );
}

export const router = createBrowserRouter([
    {
        path: '/login',
        element: <LoginPage />,
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <AppShell />,
                children: [
                    { index: true, element: <HomeRedirect /> },
                    { path: 'mail', element: <MailPage /> },
                    { path: 'settings', element: <SettingsPage /> },
                    {
                        path: 'dashboard',
                        element: (
                            <AdminRoute>
                                <DashboardPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'domains',
                        element: (
                            <AdminRoute>
                                <DomainsPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'domains/:name',
                        element: (
                            <AdminRoute>
                                <DomainDetailPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'users',
                        element: (
                            <AdminRoute>
                                <UsersPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'admins',
                        element: (
                            <GlobalAdminRoute>
                                <AdminsPage />
                            </GlobalAdminRoute>
                        ),
                    },
                    {
                        path: 'aliases',
                        element: (
                            <AdminRoute>
                                <AliasesPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'alternatives',
                        element: (
                            <AdminRoute>
                                <AlternativesPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'relays',
                        element: (
                            <AdminRoute>
                                <RelaysPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'tokens',
                        element: (
                            <AdminRoute>
                                <TokensPage />
                            </AdminRoute>
                        ),
                    },
                    {
                        path: 'fetch',
                        element: (
                            <AdminRoute>
                                <FetchPage />
                            </AdminRoute>
                        ),
                    },
                ],
            },
        ],
    },
], {
    basename: '/admin',
});
