import { AuthBootstrap } from '@/modules/auth/components/AuthBootstrap';
import { Toast } from '@heroui/react';
import { ReactNode } from 'react';

export const Providers = ({ children }: { children: ReactNode }) => (
    <AuthBootstrap>
        {children}
        <Toast.Provider placement='bottom' />
    </AuthBootstrap>
);
