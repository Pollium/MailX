import * as React from 'react';
import type { SessionUser } from '@/modules/auth/contracts/auth';

import { useAuthStore } from '@/modules/auth/store/auth';
import { authApi } from '@/modules/auth/api/api';

// Bridge de compatibilidad durante la coexistencia: la sesión vive ahora en el
// store zustand (modules/auth/store). Este archivo conserva la API `useAuth` que
// aún consumen las features/layout, y `AuthProvider` pasa a ser un bootstrap que
// puebla el store al montar. Se elimina en la fase 05, cuando los consumidores
// migren a `useSession` / al store directamente.

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
    user: SessionUser | null;
    status: AuthStatus;
    mustChangePassword: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refetch: () => Promise<void>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const setSession = useAuthStore((state) => state.setSession);
    const clearSession = useAuthStore((state) => state.clearSession);
    const setStatus = useAuthStore((state) => state.setStatus);

    const bootstrap = React.useCallback(async () => {
        setStatus('loading');
        try {
            setSession(await authApi.me());
        } catch {
            clearSession();
        }
    }, [setSession, clearSession, setStatus]);

    React.useEffect(() => {
        void bootstrap();
    }, [bootstrap]);

    return <>{children}</>;
}

export function useAuth(): AuthContextValue {
    const user = useAuthStore((state) => state.user);
    const status = useAuthStore((state) => state.status);
    const setSession = useAuthStore((state) => state.setSession);
    const clearSession = useAuthStore((state) => state.clearSession);
    const setStatus = useAuthStore((state) => state.setStatus);

    const login = React.useCallback(
        async (email: string, password: string) => {
            setSession(await authApi.login({ email, password }));
        },
        [setSession],
    );

    const logout = React.useCallback(async () => {
        try {
            await authApi.logout();
        } finally {
            clearSession();
        }
    }, [clearSession]);

    const refetch = React.useCallback(async () => {
        setStatus('loading');
        try {
            setSession(await authApi.me());
        } catch {
            clearSession();
        }
    }, [setSession, clearSession, setStatus]);

    return {
        user,
        status,
        mustChangePassword: user?.mustChangePassword ?? false,
        login,
        logout,
        refetch,
    };
}
