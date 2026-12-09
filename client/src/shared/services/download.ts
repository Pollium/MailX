import { call, Target } from '@pollium/readable-react/http/call';
import { Endpoint } from '@pollium/readable-contracts/routing';

export const download = async (endpoint: Endpoint<never, Blob>, target: Target, filename: string) => {
    const blob = await call(endpoint, { ...target, as: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: filename });
    link.click();
    URL.revokeObjectURL(url);
};
