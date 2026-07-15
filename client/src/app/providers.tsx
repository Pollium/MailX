import * as React from 'react';
import { ThemeProvider } from 'next-themes';
import { QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from '@/auth/auth-context';
import { PreferencesProvider } from '@/app/preferences';
import { queryClient } from '@/lib/query';
import { Toaster } from '@/components/ui/sonner';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <PreferencesProvider>
                <QueryClientProvider client={queryClient}>
                    <AuthProvider>
                        {children}
                        <Toaster richColors position="top-right" />
                    </AuthProvider>
                </QueryClientProvider>
            </PreferencesProvider>
        </ThemeProvider>
    );
}
