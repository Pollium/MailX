import AccountMenu from '@/shared/components/layout/AccountMenu';
import MainNav from '@/shared/components/layout/MainNav';
import SettingsNav from '@/shared/components/layout/SettingsNav';
import ComposeTool from '@/modules/mail/components/ComposeTool';
import MailboxNav from '@/modules/mail/components/MailboxNav';
import QuotaMeter from '@/modules/mail/components/QuotaMeter';
import { useLocation } from 'react-router-dom';
import { ScrollShadow } from '@heroui/react';

const Sidebar = () => {
    const { pathname } = useLocation();

    return (
        <div className='flex h-full w-60 flex-col gap-4 p-2'>
            <div className='flex items-center gap-1'>
                <AccountMenu />
                <ComposeTool />
            </div>
            <ScrollShadow hideScrollBar size={24} className='min-h-0 flex-1'>
                <nav aria-label='Principal' className='flex min-h-full flex-col gap-4'>
                    {pathname.startsWith('/settings') ? <SettingsNav /> : <MainNav top={<MailboxNav />} bottom={<QuotaMeter />} />}
                </nav>
            </ScrollShadow>
        </div>
    );
};

export default Sidebar;
