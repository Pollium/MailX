import { useAccountDialog } from '@/modules/auth/store/accountDialog';
import { nextLiveSlot, useAuthStore } from '@/modules/auth/store/auth';
import { notify } from '@/shared/services/toast';
import { isModalOpen, isTyping } from '@/shared/utils/dom';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const isMailPath = (pathname: string): boolean => pathname === '/mail' || pathname.startsWith('/mail/');

export const mailPathFor = (slot: number): string => `/mail/u/${slot}`;

export const useAccountSwitch = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const openReauth = useAccountDialog((state) => state.openReauth);

    return (slot: number) => {
        const { accounts, activeSlot, activate } = useAuthStore.getState();
        const account = accounts.find((open) => open.slot === slot);
        if(account === undefined) return;
        if(account.expired || account.user === null) return openReauth(slot);
        if(slot === activeSlot) return;
        if(isMailPath(pathname)) void navigate(mailPathFor(slot));
        else activate(slot);
        notify.info(`Ahora estás en ${account.email}`);
    };
};

export const useAccountHotkeys = () => {
    const switchTo = useAccountSwitch();

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if(!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if(event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            if(isTyping(event.target) || isModalOpen()) return;
            const { accounts, activeSlot } = useAuthStore.getState();
            const next = nextLiveSlot(accounts, activeSlot, event.key === 'ArrowDown' ? 1 : -1);
            if(next === null || next === activeSlot) return;
            event.preventDefault();
            switchTo(next);
        };
        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [switchTo]);
};
