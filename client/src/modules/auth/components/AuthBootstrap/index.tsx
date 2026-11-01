import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { loadAccounts } from '@/modules/auth/services/session';

// La cuenta de la ruta (/admin/mail/u/2/…) manda al abrir un enlace o recargar.
const slotFromUrl = (): number | null => {
    const m = /\/mail\/u\/(\d+)(?:\/|$)/.exec(window.location.pathname);
    return m ? Number(m[1]) : null;
};

// Puebla el store de sesión al montar la app (una sola llamada a /auth/accounts).
export const AuthBootstrap = ({ children }: { children: ReactNode }) => {
    useEffect(() => {
        void loadAccounts(slotFromUrl());
    }, []);

    return <>{children}</>;
};
