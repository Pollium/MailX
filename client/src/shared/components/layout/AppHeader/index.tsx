import type { ReactNode } from 'react';

interface AppHeaderProps{
    leading: ReactNode;
    trailing: ReactNode;
}

const AppHeader = ({ leading, trailing }: AppHeaderProps) => (
    <header className='flex h-[var(--app-header-height)] shrink-0 items-center justify-between gap-2 px-4 lg:px-6'>
        <div className='flex min-w-0 items-center gap-1'>{leading}</div>
        <div className='flex shrink-0 items-center gap-1'>{trailing}</div>
    </header>
);

export default AppHeader;
