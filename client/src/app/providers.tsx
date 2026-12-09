import AuthBootstrap from '@/modules/auth/components/AuthBootstrap';
import { Toast } from '@heroui/react';
import { ReactNode } from 'react';

interface ProvidersProps{
    children: ReactNode;
}

const Providers = ({ children }: ProvidersProps) => (
    <AuthBootstrap>
        {children}
        <Toast.Provider placement='bottom' />
    </AuthBootstrap>
);

export default Providers;
