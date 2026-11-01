import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { notify } from '@/shared/services/toast';
import { nextLiveSlot, useAuthStore } from '@/modules/auth/store/auth';
import { useAccountDialog } from '@/modules/auth/store/accountDialog';

export const isMailPath = (pathname: string) => pathname === '/mail' || pathname.startsWith('/mail/');

export const mailPathFor = (slot: number) => `/mail/u/${slot}`;

// Cambia la cuenta activa. En el correo la cuenta va en la ruta (/mail/u/:slot),
// así que se navega; en el resto de páginas basta con activarla. Una cuenta
// caducada abre el diálogo para volver a entrar.
export function useAccountSwitch() {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const openReauth = useAccountDialog((s) => s.openReauth);

    return useCallback(
        (slot: number, { silent = false }: { silent?: boolean } = {}) => {
            const { accounts, activeSlot, activate } = useAuthStore.getState();
            const account = accounts.find((a) => a.slot === slot);
            if (!account) return;
            if (account.expired || !account.user) {
                openReauth(slot);
                return;
            }
            if (slot === activeSlot) return;
            if (isMailPath(pathname)) void navigate(mailPathFor(slot));
            else activate(slot);
            if (!silent) notify.info(`Ahora estás en ${account.email}`);
        },
        [navigate, pathname, openReauth],
    );
}

const isEditable = (el: EventTarget | null) =>
    el instanceof HTMLElement &&
    (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

// Alt + ↑ / ↓: cuenta anterior / siguiente, saltando las caducadas.
export function useAccountHotkeys() {
    const switchTo = useAccountSwitch();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            if (isEditable(e.target) || document.querySelector('[aria-modal="true"]')) return;
            const { accounts, activeSlot } = useAuthStore.getState();
            const next = nextLiveSlot(accounts, activeSlot, e.key === 'ArrowDown' ? 1 : -1);
            if (next == null || next === activeSlot) return;
            e.preventDefault();
            switchTo(next);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [switchTo]);
}
