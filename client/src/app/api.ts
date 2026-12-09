import { configure } from '@pollium/readable-react/app/config';
import { clearData } from '@pollium/readable-react/query/data';
import { ACCOUNT_HEADER, NEW_ACCOUNT, OpenAccount } from '@/modules/auth/contracts/auth';
import { useAuthStore } from '@/modules/auth/store/auth';
import { appCopy } from '@/shared/i18n/errors';

const accountOf = (slot: number | null): string => slot === null ? NEW_ACCOUNT : String(slot);

const signatureOf = (accounts: OpenAccount[], slot: number | null): string =>
    `${slot ?? ''}|${accounts.map((account) => `${account.slot}:${account.email.toLowerCase()}`).join(',')}`;

export const configureApi = () => {
    configure({
        name: 'mailu',
        apiUrl: import.meta.env.VITE_API_URL,
        credentials: 'include',
        copy: appCopy,
        onRequest: (init) => {
            init.headers['X-Requested-With'] = 'XMLHttpRequest';
            init.headers[ACCOUNT_HEADER] ??= accountOf(useAuthStore.getState().activeSlot);
        }
    });

    useAuthStore.subscribe((state, previous) => {
        if(signatureOf(state.accounts, state.activeSlot) !== signatureOf(previous.accounts, previous.activeSlot)) clearData();
    });
};
