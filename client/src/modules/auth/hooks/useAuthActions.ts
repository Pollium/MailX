import { useRequest } from 'alova/client';
import { useAuthStore } from '@/modules/auth/store/auth';
import { authApi } from '@/modules/auth/api/api';

// Acciones de sesión compartidas por el bootstrap, el bridge useAuth y las páginas de auth.
export const useAuthActions = () => {
    const setSession = useAuthStore((state) => state.setSession);
    const clearSession = useAuthStore((state) => state.clearSession);
    const setStatus = useAuthStore((state) => state.setStatus);

    const logoutReq = useRequest(authApi.logout, { immediate: false });
    const meReq = useRequest(authApi.me, { immediate: false });

    const refetch = async () => {
        setStatus('loading');
        try {
            const user = await meReq.send();
            setSession(user);
        } catch {
            clearSession();
        }
    };

    const logout = async () => {
        try {
            await logoutReq.send();
        } finally {
            clearSession();
        }
    };

    return { refetch, logout };
};
