import MobileNav from '@/shared/components/layout/MobileNav';
import Sidebar from '@/shared/components/layout/Sidebar';
import { AccountLoginDialog } from '@/modules/auth/components/AccountLoginDialog';
import { useAccountHotkeys } from '@/modules/auth/hooks/useAccountSwitch';
import { useAccountUnreadPoller } from '@/modules/auth/hooks/useAccountUnreadPoller';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useSidebar } from '@/shared/store/sidebar';
import { Fragment, MouseEvent } from 'react';
import { Outlet } from 'react-router-dom';

const Shell = () => {
    const activeSlot = useAuthStore((state) => state.activeSlot);
    const isOpen = useSidebar((state) => state.isOpen);
    const close = useSidebar((state) => state.close);

    useAccountHotkeys();
    useAccountUnreadPoller();

    const closeOnLink = (event: MouseEvent) => {
        if(event.target instanceof Element && event.target.closest('a') !== null) close();
    };

    return (
        <div className='flex h-dvh overflow-hidden bg-side text-foreground'>
            <aside className='hidden shrink-0 lg:flex'>
                <Sidebar />
            </aside>
            {isOpen ? (
                <div className='fixed inset-0 z-40 flex lg:hidden' onClickCapture={closeOnLink}>
                    <button type='button' aria-label='Cerrar menú' onClick={close} className='absolute inset-0 bg-black/30' />
                    <aside className='relative flex bg-side shadow-xl'>
                        <Sidebar />
                    </aside>
                </div>
            ) : null}
            <div className='flex min-w-0 flex-1 flex-col lg:py-2 lg:pe-2'>
                <main className='relative flex min-h-0 flex-1 flex-col overflow-hidden border-line bg-panel lg:rounded-lg lg:border'>
                    <Fragment key={activeSlot ?? 'none'}>
                        <Outlet />
                    </Fragment>
                </main>
                <MobileNav />
            </div>
            <AccountLoginDialog />
        </div>
    );
};

export default Shell;
