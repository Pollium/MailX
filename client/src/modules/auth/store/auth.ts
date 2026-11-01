import { create } from 'zustand';
import type { OpenAccount, SessionUser } from '@/modules/auth/contracts/auth';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

// Cuenta activa de esta pestaña: sobrevive a un recargo sin pisar a otras pestañas.
const STORAGE_KEY = 'mailu.account';

const readStored = (): number | null => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw != null && /^\d+$/.test(raw) ? Number(raw) : null;
    } catch {
        return null;
    }
};

const writeStored = (slot: number | null) => {
    try {
        if (slot == null) sessionStorage.removeItem(STORAGE_KEY);
        else sessionStorage.setItem(STORAGE_KEY, String(slot));
    } catch {
        // Almacenamiento bloqueado: solo se pierde la cuenta activa al recargar.
    }
};

const live = (accounts: OpenAccount[], slot: number | null | undefined) =>
    slot == null ? undefined : accounts.find((a) => a.slot === slot && !a.expired && a.user);

// Siguiente cuenta viva a partir de `from` (en orden de posición, dando la vuelta).
export const nextLiveSlot = (
    accounts: OpenAccount[],
    from: number | null,
    step: 1 | -1 = 1,
): number | null => {
    const alive = accounts.filter((a) => !a.expired && a.user).map((a) => a.slot);
    if (!alive.length) return null;
    if (from == null) return alive[0]!;
    const sorted = [...alive].sort((a, b) => a - b);
    const after = step === 1 ? sorted.find((s) => s > from) : [...sorted].reverse().find((s) => s < from);
    return after ?? (step === 1 ? sorted[0]! : sorted[sorted.length - 1]!);
};

interface AuthState {
    accounts: OpenAccount[];
    maxAccounts: number;
    activeSlot: number | null;
    // Usuario de la cuenta activa (lo que leía la app antes de haber varias cuentas).
    user: SessionUser | null;
    status: AuthStatus;
    // Sustituye la lista y elige la cuenta activa: `preferred`, la actual, la
    // recordada en esta pestaña o la primera viva, en ese orden.
    setAccounts: (accounts: OpenAccount[], max: number, preferred?: number | null) => void;
    activate: (slot: number) => boolean;
    // Marca una cuenta como caducada. Si era la activa pasa a la siguiente viva;
    // devuelve la nueva activa (o null si no queda ninguna).
    markExpired: (slot: number) => number | null;
    clearSession: () => void;
    setStatus: (status: AuthStatus) => void;
}

// Fuente única de verdad de la sesión (reemplaza al React Context de auth).
export const useAuthStore = create<AuthState>((set, get) => ({
    accounts: [],
    maxAccounts: 5,
    activeSlot: null,
    user: null,
    status: 'loading',

    setAccounts: (accounts, max, preferred) => {
        const { activeSlot } = get();
        const pick =
            live(accounts, preferred) ??
            live(accounts, activeSlot) ??
            live(accounts, readStored()) ??
            live(accounts, nextLiveSlot(accounts, null));
        writeStored(pick?.slot ?? null);
        set({
            accounts,
            maxAccounts: max,
            activeSlot: pick?.slot ?? null,
            user: pick?.user ?? null,
            status: pick ? 'authenticated' : 'unauthenticated',
        });
    },

    activate: (slot) => {
        const account = live(get().accounts, slot);
        if (!account) return false;
        writeStored(slot);
        set({ activeSlot: slot, user: account.user, status: 'authenticated' });
        return true;
    },

    markExpired: (slot) => {
        const { accounts, activeSlot } = get();
        if (!accounts.some((a) => a.slot === slot && !a.expired)) return activeSlot;
        const next = accounts.map((a) => (a.slot === slot ? { ...a, expired: true, user: null } : a));
        if (slot !== activeSlot) {
            set({ accounts: next });
            return activeSlot;
        }
        const nextSlot = nextLiveSlot(next, slot);
        const account = live(next, nextSlot);
        writeStored(account?.slot ?? null);
        set({
            accounts: next,
            activeSlot: account?.slot ?? null,
            user: account?.user ?? null,
            status: account ? 'authenticated' : 'unauthenticated',
        });
        return account?.slot ?? null;
    },

    clearSession: () => {
        writeStored(null);
        set({ accounts: [], activeSlot: null, user: null, status: 'unauthenticated' });
    },

    setStatus: (status) => set({ status }),
}));
