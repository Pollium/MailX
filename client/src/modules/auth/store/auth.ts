import { OpenAccount, SessionUser } from '@/modules/auth/contracts/auth';
import { create } from 'zustand';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

const STORAGE_KEY = 'mailu.account';
const SLOT = /^\d+$/;

const readStored = (): number | null => {
    try{
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw !== null && SLOT.test(raw) ? Number(raw) : null;
    }catch{
        return null;
    }
};

const writeStored = (slot: number | null) => {
    try{
        if(slot === null) sessionStorage.removeItem(STORAGE_KEY);
        else sessionStorage.setItem(STORAGE_KEY, String(slot));
    }catch{
        return;
    }
};

const isLive = (account: OpenAccount): boolean => !account.expired && account.user !== null;

const liveAt = (accounts: OpenAccount[], slot: number | null | undefined): OpenAccount | undefined =>
    slot == null ? undefined : accounts.find((account) => account.slot === slot && isLive(account));

export const nextLiveSlot = (accounts: OpenAccount[], from: number | null, step: 1 | -1 = 1): number | null => {
    const alive = accounts.filter(isLive).map((account) => account.slot).sort((a, b) => a - b);
    if(alive.length === 0) return null;
    if(from === null) return alive[0]!;
    const after = step === 1 ? alive.find((slot) => slot > from) : alive.findLast((slot) => slot < from);
    return after ?? (step === 1 ? alive[0]! : alive.at(-1)!);
};

interface AuthState{
    accounts: OpenAccount[];
    maxAccounts: number;
    activeSlot: number | null;
    user: SessionUser | null;
    status: AuthStatus;
    setAccounts: (accounts: OpenAccount[], max: number, preferred?: number | null) => void;
    activate: (slot: number) => boolean;
    markExpired: (slot: number) => number | null;
    clearSession: () => void;
}

const activeOf = (account: OpenAccount | undefined) => {
    writeStored(account?.slot ?? null);
    return {
        activeSlot: account?.slot ?? null,
        user: account?.user ?? null,
        status: account === undefined ? 'unauthenticated' as const : 'authenticated' as const
    };
};

export const useAuthStore = create<AuthState>((set, get) => ({
    accounts: [],
    maxAccounts: 5,
    activeSlot: null,
    user: null,
    status: 'loading',

    setAccounts: (accounts, max, preferred) => {
        const pick = liveAt(accounts, preferred) ?? liveAt(accounts, get().activeSlot) ?? liveAt(accounts, readStored()) ?? liveAt(accounts, nextLiveSlot(accounts, null));
        set({ accounts, maxAccounts: max, ...activeOf(pick) });
    },

    activate: (slot) => {
        const account = liveAt(get().accounts, slot);
        if(account === undefined) return false;
        set(activeOf(account));
        return true;
    },

    markExpired: (slot) => {
        const { accounts, activeSlot } = get();
        if(!accounts.some((account) => account.slot === slot && !account.expired)) return activeSlot;
        const next = accounts.map((account) => account.slot === slot ? { ...account, expired: true, user: null } : account);
        if(slot !== activeSlot){
            set({ accounts: next });
            return activeSlot;
        }
        const state = activeOf(liveAt(next, nextLiveSlot(next, slot)));
        set({ accounts: next, ...state });
        return state.activeSlot;
    },

    clearSession: () => {
        writeStored(null);
        set({ accounts: [], activeSlot: null, user: null, status: 'unauthenticated' });
    }
}));
