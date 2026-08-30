import { describe, expect, it } from 'vitest';

import { discoverRoutes } from '@/app/routes';

describe('discoverRoutes', () => {
    it('publishes the sign-in page at the guest path the auth guards redirect to', () => {
        expect(discoverRoutes()).toContainEqual(
            expect.objectContaining({ tier: 'guest', path: '/sign-in' }),
        );
    });
});
