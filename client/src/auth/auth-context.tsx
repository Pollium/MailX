import * as React from 'react';
import type { SessionUser } from '@/shared';

import { api, ApiClientError } from '@/lib/api';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
    user: SessionUser | null;
    status: AuthStatus;
    mustChangePassword: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refetch: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = React.useState<SessionUser | null>(null);
    const [status, setStatus] = React.useState<AuthStatus>('loading');

    const refetch = React.useCallback(async () => {
        try {
            const me = await api.get<SessionUser>('/auth/me');
            setUser(me);
            setStatus('authenticated');
        } catch {
            setUser(null);
            setStatus('unauthenticated');
        }
    }, []);

    React.useEffect(() => {
        void refetch();
    }, [refetch]);

    const login = React.useCallback(
        async (email: string, password: string) => {
            const me = await api.post<SessionUser>('/auth/login', { email, password });
            setUser(me);
            setStatus('authenticated');
        },
        [],
    );

    const logout = React.useCallback(async () => {
        try {
            await api.post<void>('/auth/logout');
        } catch (error) {
            if (!(error instanceof ApiClientError)) throw error;
        } finally {
            setUser(null);
            setStatus('unauthenticated');
        }
    }, []);

    const value = React.useMemo<AuthContextValue>(
        () => ({
            user,
            status,
            mustChangePassword: user?.mustChangePassword ?? false,
            login,
            logout,
            refetch,
        }),
        [user, status, login, logout, refetch],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const ctx = React.useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth debe usarse dentro de <AuthProvider>');
    }
    return ctx;
}
