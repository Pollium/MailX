import { DiscoveredRoute, PageLoader } from '@/shared/contracts/routing/route';
import { parseRouteFile } from '@/shared/utils/routing/parseRouteFile';

const modules = import.meta.glob([
    '/src/modules/*/pages/{guest,protected,admin,globaladmin}/index.tsx',
    '/src/modules/*/pages/{guest,protected,admin,globaladmin}/**/index.tsx'
]);

const assertUnique = (routes: DiscoveredRoute[]) => {
    const seen = new Set<string>();
    for(const route of routes){
        if(seen.has(route.path)) throw new Error(`Duplicate route path from folder discovery: ${route.path}`);
        seen.add(route.path);
    }
};

export const discoverRoutes = (): DiscoveredRoute[] => {
    const routes = Object.entries(modules).map(([file, load]) => ({ ...parseRouteFile(file), load: load as PageLoader }));
    if(import.meta.env.DEV) assertUnique(routes);
    return routes;
};
