import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';

// Puebla el store de sesión al montar la app (una sola llamada a /auth/me).
// Reemplaza al antiguo AuthProvider basado en Context.
export const AuthBootstrap = ({ children }: { children: ReactNode }) => {
    const { refetch } = useAuthActions();

    useEffect(() => {
        void refetch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <>{children}</>;
};
