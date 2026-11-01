import { authApi } from '@/modules/auth/api/api';
import { nextLiveSlot, useAuthStore } from '@/modules/auth/store/auth';
import type { SignInInput } from '@/modules/auth/contracts/auth';

// Operaciones de sesión fuera de React: las usan el bootstrap, el login, el menú de
// cuenta y la barra de cuentas. El estado vive en useAuthStore.

export async function loadAccounts(preferred?: number | null): Promise<void> {
    const { setAccounts, clearSession } = useAuthStore.getState();
    try {
        const res = await authApi.accounts().send();
        setAccounts(res.accounts, res.max, preferred);
    } catch {
        clearSession();
    }
}

// Inicia sesión en una cuenta más (o vuelve a entrar en una caducada) sin cerrar
// las demás. Devuelve su posición, que queda como cuenta activa.
export async function signIn(input: SignInInput): Promise<number | null> {
    const res = await authApi.login(input).send();
    const slot = res.slot ?? null;
    await loadAccounts(slot);
    return slot;
}

// Cierra solo esa cuenta. Si era la activa, pasa a la siguiente que siga abierta.
export async function closeAccount(slot: number): Promise<void> {
    const { accounts } = useAuthStore.getState();
    const rest = accounts.filter((a) => a.slot !== slot);
    try {
        await authApi.removeAccount(slot).send();
    } finally {
        await loadAccounts(nextLiveSlot(rest, slot));
    }
}

export async function logoutAll(): Promise<void> {
    try {
        await authApi.logout().send();
    } finally {
        useAuthStore.getState().clearSession();
    }
}
