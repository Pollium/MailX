import { describe, expect, it } from 'vitest';

import { discoverRoutes } from '@/app/routes';

describe('discoverRoutes', () => {
    it('publishes the sign-in page at the guest path the auth guards redirect to', () => {
        expect(discoverRoutes()).toContainEqual(
            expect.objectContaining({ tier: 'guest', path: '/sign-in' }),
        );
    });

    it('publishes every settings section the sidebar links to', () => {
        const paths = discoverRoutes()
            .filter((route) => route.tier === 'protected')
            .map((route) => route.path);

        expect(paths).toEqual(
            expect.arrayContaining([
                '/settings',
                '/settings/password',
                '/settings/appearance',
                '/settings/vacation',
                '/settings/forwarding',
                '/settings/spam',
            ]),
        );
    });

    it('puts the mail account in the path so each tab keeps its own', () => {
        const paths = discoverRoutes()
            .filter((route) => route.tier === 'protected')
            .map((route) => route.path);

        expect(paths).toEqual(expect.arrayContaining(['/mail', '/mail/u/:slot']));
    });
});
