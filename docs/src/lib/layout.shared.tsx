import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export const baseOptions = (): BaseLayoutProps => ({
    nav: { title: 'Mailu Admin' },
    links: [{ text: 'Mailu', url: 'https://mailu.io', external: true }]
});
