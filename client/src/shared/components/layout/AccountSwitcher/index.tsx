import { Avatar, Dropdown, Separator } from '@heroui/react';
import { ChevronsUpDown, LogOut } from 'lucide-react';
import type { Key } from 'react';

import { accountColor, accountInitials, ROLE_LABEL } from '@/shared/utils/account';
import type { SessionUser } from '@/modules/auth/contracts/auth';
import { cn } from '@/shared/utils/cn';

interface AccountSwitcherProps{
    user: SessionUser | null;
    onLogout: () => void | Promise<void>;
    variant?: 'full' | 'compact';
}

export function AccountSwitcher({
    user,
    onLogout,
    variant = 'full',
}: AccountSwitcherProps) {
    if (!user) return null;

    const onAction = (key: Key) => {
        if (key === 'logout') void onLogout();
    };

    return (
        <Dropdown>
            <Dropdown.Trigger
                aria-label='Menú de cuenta'
                className={cn(
                    'flex items-center rounded-lg text-left transition-colors hover:bg-accent',
                    'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                    variant === 'full'
                        ? 'w-full gap-3 px-2 py-2'
                        : 'h-10 w-10 justify-center',
                )}
            >
                <AccountAvatar email={user.email} />
                {variant === 'full' && (
                    <>
                        <span className='min-w-0 flex-1'>
                            <span className='block truncate text-sm font-semibold text-foreground'>
                                {user.email.split('@')[0]}
                            </span>
                            <span className='block truncate text-xs text-muted-foreground'>
                                {user.email}
                            </span>
                        </span>
                        <ChevronsUpDown className='h-4 w-4 shrink-0 text-muted-foreground' />
                    </>
                )}
            </Dropdown.Trigger>

            <Dropdown.Popover
                placement={variant === 'compact' ? 'right bottom' : 'bottom end'}
                className='w-72 p-1.5'
            >
                <div className='flex items-center gap-2.5 px-2 py-2'>
                    <AccountAvatar email={user.email} />
                    <span className='min-w-0 flex-1'>
                        <span className='block truncate text-sm font-medium text-foreground'>
                            {user.email}
                        </span>
                        <span className='block truncate text-xs text-muted-foreground'>
                            {ROLE_LABEL[user.role]}
                        </span>
                    </span>
                </div>

                <Separator className='my-1' />

                <Dropdown.Menu aria-label='Acciones de cuenta' onAction={onAction}>
                    <Dropdown.Item
                        id='logout'
                        className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium text-foreground'
                    >
                        <LogOut className='h-4 w-4' />
                        Cerrar sesión
                    </Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown>
    );
}

export function AccountAvatar({ email }: { email: string }) {
    return (
        <Avatar className='h-8 w-8 shrink-0'>
            <Avatar.Fallback
                className='flex h-full w-full items-center justify-center rounded-full text-xs font-semibold text-white'
                style={{ backgroundColor: accountColor(email) }}
            >
                {accountInitials(email)}
            </Avatar.Fallback>
        </Avatar>
    );
}
