import { ACCOUNT_HEADER, NEW_ACCOUNT, SignInInput, authRoutes } from '@/modules/auth/contracts/auth';
import { nextLiveSlot, useAuthStore } from '@/modules/auth/store/auth';
import { call } from '@pollium/readable-react/http/call';

const keyring = { [ACCOUNT_HEADER]: NEW_ACCOUNT };

export const loadAccounts = async (preferred?: number | null): Promise<void> => {
    const { setAccounts, clearSession } = useAuthStore.getState();
    try{
        const { accounts, max } = await call(authRoutes.accounts, { headers: keyring });
        setAccounts(accounts, max, preferred);
    }catch{
        clearSession();
    }
};

export const signIn = async (input: SignInInput): Promise<number | null> => {
    const { slot = null } = await call(authRoutes.login, { body: input, headers: keyring });
    await loadAccounts(slot);
    return slot;
};

export const closeAccount = async (slot: number): Promise<void> => {
    const rest = useAuthStore.getState().accounts.filter((account) => account.slot !== slot);
    try{
        await call(authRoutes.close, { path: { slot } });
    }finally{
        await loadAccounts(nextLiveSlot(rest, slot));
    }
};

export const logoutAll = async (): Promise<void> => {
    try{
        await call(authRoutes.logout);
    }finally{
        useAuthStore.getState().clearSession();
    }
};

export const logout = (): Promise<void> => {
    const slot = useAuthStore.getState().activeSlot;
    return slot === null ? logoutAll() : closeAccount(slot);
};
