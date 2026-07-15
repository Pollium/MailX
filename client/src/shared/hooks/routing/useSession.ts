import { useAuthStore } from '@/modules/auth/store/auth';
import { hasPanelAccess } from '@/modules/auth/contracts/auth';
import type { Session } from '@/shared/contracts/routing/session';

// Deriva la sesión desde el store. El store lo inicializa AuthBootstrap
// (una sola llamada a /auth/me al montar la app).
export const useSession = (): Session => {
    const user = useAuthStore((state) => state.user);
    const status = useAuthStore((state) => state.status);

    return {
        user,
        status,
        isAuthenticated: status === 'authenticated',
        hasPanelAccess: hasPanelAccess(user),
        isGlobalAdmin: user?.role === 'global_admin',
        mustChangePassword: user?.mustChangePassword ?? false,
        isLoading: status === 'loading',
    };
};
