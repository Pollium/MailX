export type NavPanel = 'admin' | 'settings';

export const panelFor = (pathname: string): NavPanel =>
    pathname.startsWith('/settings') ? 'settings' : 'admin';
