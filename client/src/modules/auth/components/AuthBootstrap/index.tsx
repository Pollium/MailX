import { loadAccounts } from '@/modules/auth/services/session';
import { ReactNode, useEffect } from 'react';

interface AuthBootstrapProps{
    children: ReactNode;
}

const slotFromUrl = (): number | null => {
    const match = /\/mail\/u\/(\d+)(?:\/|$)/.exec(window.location.pathname);
    return match === null ? null : Number(match[1]);
};

const AuthBootstrap = ({ children }: AuthBootstrapProps) => {
    useEffect(() => {
        void loadAccounts(slotFromUrl());
    }, []);

    return children;
};

export default AuthBootstrap;
