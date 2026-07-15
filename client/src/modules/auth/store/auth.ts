import { create } from 'zustand';
import type { SessionUser } from '@/modules/auth/contracts/auth';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
    user: SessionUser | null;
    status: AuthStatus;
    setSession: (user: SessionUser) => void;
    clearSession: () => void;
    setStatus: (status: AuthStatus) => void;
}

// Fuente única de verdad de la sesión (reemplaza al React Context de auth).
export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    status: 'loading',
    setSession: (user) => set({ user, status: 'authenticated' }),
    clearSession: () => set({ user: null, status: 'unauthenticated' }),
    setStatus: (status) => set({ status }),
}));
