import { Avatar, Dropdown, Header, Kbd, Separator } from '@heroui/react';
import { Check, ChevronsUpDown, LogOut, Settings, Shield, UserPlus } from 'lucide-react';
import type { Key } from 'react';

import { useNavigate } from 'react-router-dom';
import { accountColor, accountInitials, ROLE_LABEL } from '@/shared/utils/account';
import { hasPanelAccess } from '@/modules/auth/contracts/auth';
import type { SessionUser } from '@/modules/auth/contracts/auth';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useAccountUnread } from '@/modules/auth/store/unread';
import { useAccountDialog } from '@/modules/auth/store/accountDialog';
import { useAccountSwitch } from '@/modules/auth/hooks/useAccountSwitch';
import { cn } from '@/shared/utils/cn';

interface AccountSwitcherProps{
    user: SessionUser | null;
    // Cierra la sesión solo en la cuenta activa.
    onLogout: () => void | Promise<void>;
    // Cierra la sesión en todas las cuentas del navegador.
    onLogoutAll: () => void | Promise<void>;
    variant?: 'full' | 'compact';
}

const ITEM = 'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium text-foreground';

export function AccountSwitcher({
    user,
    onLogout,
    onLogoutAll,
    variant = 'full',
}: AccountSwitcherProps) {
    const navigate = useNavigate();
    const accounts = useAuthStore((s) => s.accounts);
    const activeSlot = useAuthStore((s) => s.activeSlot);
    const maxAccounts = useAuthStore((s) => s.maxAccounts);
    const unread = useAccountUnread((s) => s.bySlot);
    const openAdd = useAccountDialog((s) => s.openAdd);
    const switchTo = useAccountSwitch();

    if (!user) return null;

    const canReachPanel = hasPanelAccess(user);
    const others = accounts.filter((a) => a.slot !== activeSlot);
    const full = accounts.length >= maxAccounts;
    const several = accounts.length > 1;

    const onAction = (key: Key) => {
        const k = String(key);
        if (k.startsWith('switch-')) switchTo(Number(k.slice('switch-'.length)));
        if (k === 'add') openAdd();
        if (k === 'logout') void onLogout();
        if (k === 'logout-all') void onLogoutAll();
        if (k === 'admin') void navigate('/dashboard');
        if (k === 'settings') void navigate('/settings');
    };

    return (
        <Dropdown>
            <Dropdown.Trigger
                aria-label='Menú de cuenta'
                className={cn(
                    'flex items-center rounded-lg text-left transition-colors hover:bg-accent-surface',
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
                placement='bottom end'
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
                    {several ? <Check className='h-4 w-4 shrink-0 text-foreground' /> : null}
                </div>

                <Separator className='my-1' />

                <Dropdown.Menu aria-label='Acciones de cuenta' onAction={onAction}>
                    <Dropdown.Section aria-label='Cuentas'>
                        {others.length ? (
                            <Header className='flex items-center justify-between px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
                                <span>Otras cuentas</span>
                                <span className='flex items-center gap-1 normal-case tracking-normal'>
                                    <Kbd>Alt</Kbd>
                                    <Kbd>↑↓</Kbd>
                                </span>
                            </Header>
                        ) : null}
                        {others.map((account) => {
                            const count = unread[account.slot];
                            return (
                                <Dropdown.Item
                                    key={account.slot}
                                    id={`switch-${account.slot}`}
                                    textValue={account.email}
                                    className={ITEM}
                                >
                                    <AccountAvatar email={account.email} size='sm' />
                                    <span className='min-w-0 flex-1 truncate text-[13px]'>
                                        {account.email}
                                    </span>
                                    {account.expired ? (
                                        <span className='shrink-0 text-xs font-medium text-amber-600 dark:text-amber-400'>
                                            Volver a entrar
                                        </span>
                                    ) : count ? (
                                        <span className='shrink-0 rounded-full bg-muted-surface px-1.5 text-xs font-semibold tabular-nums'>
                                            {count}
                                        </span>
                                    ) : null}
                                </Dropdown.Item>
                            );
                        })}
                        <Dropdown.Item
                            id='add'
                            textValue='Añadir otra cuenta'
                            isDisabled={full}
                            className={cn(ITEM, full && 'text-muted-foreground')}
                        >
                            <UserPlus className='h-4 w-4' />
                            {full ? `Máximo ${maxAccounts} cuentas` : 'Añadir otra cuenta'}
                        </Dropdown.Item>
                    </Dropdown.Section>

                    <Dropdown.Section aria-label='Cuenta activa' className='mt-1 border-t border-border pt-1'>
                        {canReachPanel ? (
                            <Dropdown.Item id='admin' textValue='Panel de administración' className={ITEM}>
                                <Shield className='h-4 w-4' />
                                Panel de administración
                            </Dropdown.Item>
                        ) : null}
                        {/* /mail oculta la barra lateral: sin esto un usuario normal no
                            tenía forma de llegar a Ajustes. */}
                        <Dropdown.Item id='settings' textValue='Ajustes' className={ITEM}>
                            <Settings className='h-4 w-4' />
                            Ajustes
                        </Dropdown.Item>
                        <Dropdown.Item
                            id='logout'
                            textValue={several ? 'Cerrar sesión en esta cuenta' : 'Cerrar sesión'}
                            className={ITEM}
                        >
                            <LogOut className='h-4 w-4' />
                            {several ? 'Cerrar sesión en esta cuenta' : 'Cerrar sesión'}
                        </Dropdown.Item>
                        {several ? (
                            <Dropdown.Item
                                id='logout-all'
                                textValue='Cerrar sesión en todas'
                                variant='danger'
                                className={cn(ITEM, 'text-danger')}
                            >
                                <LogOut className='h-4 w-4' />
                                Cerrar sesión en todas
                            </Dropdown.Item>
                        ) : null}
                    </Dropdown.Section>
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown>
    );
}

const AVATAR_SIZE = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-8 w-8 text-xs',
};

export function AccountAvatar({
    email,
    size = 'md',
}: {
    email: string;
    size?: keyof typeof AVATAR_SIZE;
}) {
    return (
        <Avatar className={cn('shrink-0', AVATAR_SIZE[size])}>
            <Avatar.Fallback
                className='flex h-full w-full items-center justify-center rounded-full font-semibold text-white'
                style={{ backgroundColor: accountColor(email) }}
            >
                {accountInitials(email)}
            </Avatar.Fallback>
        </Avatar>
    );
}
