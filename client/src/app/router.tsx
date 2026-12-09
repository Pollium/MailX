import { discoverRoutes } from '@/app/routes';
import { lazyElement } from '@/app/lazyElement';
import PasswordChangeGate from '@/modules/auth/components/PasswordChangeGate';
import Shell from '@/shared/components/layout/Shell';
import AdminGuard from '@/shared/components/routing/AdminGuard';
import GlobalAdminGuard from '@/shared/components/routing/GlobalAdminGuard';
import GuestGuard from '@/shared/components/routing/GuestGuard';
import HomeRedirect from '@/shared/components/routing/HomeRedirect';
import NotFound from '@/shared/components/routing/NotFound';
import ProtectedGuard from '@/shared/components/routing/ProtectedGuard';
import RouteErrorBoundary from '@/shared/components/routing/RouteErrorBoundary';
import { DiscoveredRoute, RouteTier } from '@/shared/contracts/routing/route';
import { createBrowserRouter, RouteObject } from 'react-router-dom';

const discovered = discoverRoutes();

const routesOf = (tier: RouteTier): RouteObject[] => discovered
    .filter((route) => route.tier === tier)
    .map((route: DiscoveredRoute) => {
        const path = route.path.replace(/^\//, '');
        return path === '' ? { index: true, element: lazyElement(route.load) } : { path, element: lazyElement(route.load) };
    });

const guarded = (element: RouteObject['element'], children: RouteObject[]): RouteObject[] => children.length === 0 ? [] : [{ element, children }];

const signedIn: RouteObject[] = [
    { index: true, element: <HomeRedirect /> },
    ...routesOf('protected'),
    ...guarded(<AdminGuard />, routesOf('admin')),
    ...guarded(<GlobalAdminGuard />, routesOf('globaladmin'))
];

export const router = createBrowserRouter([{
    element: <RouteErrorBoundary />,
    children: [
        ...guarded(<GuestGuard />, routesOf('guest')),
        { element: <ProtectedGuard />, children: [{ element: <PasswordChangeGate />, children: [{ element: <Shell />, children: signedIn }] }] },
        { path: '*', element: <NotFound /> }
    ]
}], { basename: '/admin' });
