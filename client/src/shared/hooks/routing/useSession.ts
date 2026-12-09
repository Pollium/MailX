import { hasPanelAccess } from '@/modules/auth/contracts/auth';
import { useAuthStore } from '@/modules/auth/store/auth';
import { Session } from '@/shared/contracts/routing/session';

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
        isLoading: status === 'loading'
    };
};
