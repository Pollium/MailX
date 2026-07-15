import * as React from 'react';
import { Toast } from '@heroui/react';

import { AuthBootstrap } from '@/modules/auth/components/AuthBootstrap';
import { PreferencesProvider } from '@/app/preferences';

// Composición final: el tema se aplica en main.tsx (initTheme) y desde Ajustes
// (applyTheme); la sesión la puebla AuthBootstrap en el store; los toasts usan HeroUI.
// Ya no hay react-query, next-themes ni sonner.
export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <PreferencesProvider>
            <AuthBootstrap>
                {children}
                <Toast.Provider placement='top end' />
            </AuthBootstrap>
        </PreferencesProvider>
    );
}
