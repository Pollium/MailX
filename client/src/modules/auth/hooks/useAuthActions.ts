import { useAuthStore } from '@/modules/auth/store/auth';
import { closeAccount, loadAccounts, logoutAll } from '@/modules/auth/services/session';

// Acciones de sesión compartidas por el bootstrap, el menú de cuenta y las páginas de auth.
export const useAuthActions = () => {
    // Vuelve a leer las cuentas (p. ej. tras cambiar la contraseña obligatoria o el
    // rol de la cuenta activa) sin cambiar de cuenta.
    const refetch = () => loadAccounts();

    // Cierra la sesión en la cuenta activa; las demás siguen abiertas.
    const logout = async () => {
        const slot = useAuthStore.getState().activeSlot;
        if (slot == null) return logoutAll();
        return closeAccount(slot);
    };

    return { refetch, logout, logoutAll };
};
