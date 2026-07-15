import type { SessionUser } from '@/modules/auth/contracts/auth';
import type { AuthStatus } from '@/modules/auth/store/auth';

export interface Session {
    user: SessionUser | null;
    status: AuthStatus;
    isAuthenticated: boolean;
    hasPanelAccess: boolean;
    isGlobalAdmin: boolean;
    mustChangePassword: boolean;
    isLoading: boolean;
}
