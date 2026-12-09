import Mailbox from '@/modules/mail/components/Mailbox';
import { mailPathFor } from '@/modules/auth/hooks/useAccountSwitch';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useLayoutEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const slotOf = (raw: string | undefined): number | null => raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : null;

const MailAccount = () => {
    const navigate = useNavigate();
    const slot = slotOf(useParams().slot);
    const activeSlot = useAuthStore((state) => state.activeSlot);
    const activate = useAuthStore((state) => state.activate);
    const isAlive = useAuthStore((state) => state.accounts.some((account) => account.slot === slot && !account.expired && account.user !== null));
    const last = useRef(slot);

    useLayoutEffect(() => {
        const isNewRoute = last.current !== slot;
        last.current = slot;
        if(isNewRoute && slot !== null && isAlive){
            if(slot !== activeSlot) activate(slot);
            return;
        }
        if(activeSlot !== null && slot !== activeSlot) void navigate(mailPathFor(activeSlot), { replace: true });
    }, [slot, activeSlot, isAlive, activate, navigate]);

    return slot !== null && slot === activeSlot ? <Mailbox /> : null;
};

export default MailAccount;
