import AccountMenu from '@/shared/components/layout/AccountMenu';
import MainNav from '@/shared/components/layout/MainNav';
import SettingsNav from '@/shared/components/layout/SettingsNav';
import ComposeTool from '@/modules/mail/components/ComposeTool';
import MailboxNav from '@/modules/mail/components/MailboxNav';
import QuotaMeter from '@/modules/mail/components/QuotaMeter';
import { isMailPath } from '@/modules/auth/hooks/useAccountSwitch';
import { useLocation } from 'react-router-dom';

const Sidebar = () => {
    const { pathname } = useLocation();
    const isMail = isMailPath(pathname);

    return (
        <div className='flex h-full w-60 flex-col gap-4 p-2'>
            <div className='flex items-center gap-1'>
                <AccountMenu />
                {isMail ? <ComposeTool /> : null}
            </div>
            <nav aria-label='Principal' className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto'>
                {pathname.startsWith('/settings') ? <SettingsNav /> : isMail ? <MainNav top={<MailboxNav />} bottom={<QuotaMeter />} /> : <MainNav />}
            </nav>
        </div>
    );
};

export default Sidebar;
