import { mailPathFor } from '@/modules/auth/hooks/useAccountSwitch';
import { useAuthStore } from '@/modules/auth/store/auth';
import { MailboxView, searchOf, viewOf } from '@/modules/mail/utils/mailbox';
import { useNavigate, useSearchParams } from 'react-router-dom';

export const useMailbox = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const slot = useAuthStore((state) => state.activeSlot) ?? 0;
    const view = viewOf(params);

    const linkTo = (next: Partial<MailboxView>): string => `${mailPathFor(slot)}${searchOf(next)}`;
    const go = (patch: Partial<MailboxView>, replace = false) => void navigate(linkTo({ ...view, ...patch }), { replace, state: { from: view.open } });

    return { view, linkTo, go };
};
