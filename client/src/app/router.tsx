import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';

import { discoverRoutes } from '@/app/routes';
import { lazyElement } from '@/app/lazyElement';
import type { DiscoveredRoute, RouteTier } from '@/shared/contracts/routing/route';
import { useSession } from '@/shared/hooks/routing/useSession';
import { DashboardLayout } from '@/shared/components/layout/DashboardLayout';
import GuestGuard from '@/shared/components/routing/GuestGuard';
import ProtectedGuard from '@/shared/components/routing/ProtectedGuard';
import AdminGuard from '@/shared/components/routing/AdminGuard';
import GlobalAdminGuard from '@/shared/components/routing/GlobalAdminGuard';
import PasswordChangeGate from '@/modules/auth/components/PasswordChangeGate';
import RouteErrorBoundary from '@/shared/components/routing/RouteErrorBoundary';
import NotFound from '@/shared/components/routing/NotFound';

// Descubrimiento por convención de carpetas: cada modules/<x>/pages/<tier>/**/index.tsx
// se convierte en ruta. Tiers: guest | protected | admin | globaladmin.
const toRoutes = (list: DiscoveredRoute[]): RouteObject[] =>
    list.map((route) => {
        const path = route.path.replace(/^\//, '');
        return path === ''
            ? { index: true, element: lazyElement(route.load) }
            : { path, element: lazyElement(route.load) };
    });

const discovered = discoverRoutes();
const byTier = (tier: RouteTier): DiscoveredRoute[] => discovered.filter((r) => r.tier === tier);

function HomeRedirect() {
    const { hasPanelAccess } = useSession();
    return <Navigate to={hasPanelAccess ? '/dashboard' : '/mail'} replace />;
}

// Rutas protegidas: van dentro de ProtectedGuard -> PasswordChangeGate -> DashboardLayout.
const protectedChildren: RouteObject[] = [
    { index: true, element: <HomeRedirect /> },
    ...toRoutes(byTier('protected')),
];

const admin = toRoutes(byTier('admin'));
if (admin.length) protectedChildren.push({ element: <AdminGuard />, children: admin });

const globalAdmin = toRoutes(byTier('globaladmin'));
if (globalAdmin.length) protectedChildren.push({ element: <GlobalAdminGuard />, children: globalAdmin });

const children: RouteObject[] = [];

const guest = toRoutes(byTier('guest'));
if (guest.length) children.push({ element: <GuestGuard />, children: guest });

children.push({
    element: <ProtectedGuard />,
    children: [
        {
            element: <PasswordChangeGate />,
            children: [{ element: <DashboardLayout />, children: protectedChildren }],
        },
    ],
});

children.push({ path: '*', element: <NotFound /> });

export const router = createBrowserRouter([{ element: <RouteErrorBoundary />, children }], {
    basename: '/admin',
});
