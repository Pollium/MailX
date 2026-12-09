import { useAuthStore } from '@/modules/auth/store/auth';
import { toast } from '@heroui/react';
import { ApiError } from '@pollium/readable-react/http/ApiError';

export const expireOnRefusal = (error: Error) => {
    if(!(error instanceof ApiError) || error.code !== 'Auth::Unauthorized') return;

    const { accounts, activeSlot, markExpired } = useAuthStore.getState();
    const lost = accounts.find((account) => account.slot === activeSlot && !account.expired);
    if(lost === undefined) return;

    const next = markExpired(lost.slot);
    const now = useAuthStore.getState().accounts.find((account) => account.slot === next);
    if(now !== undefined) toast.warning(`La sesión de ${lost.email} caducó. Ahora estás en ${now.email}.`);
};
