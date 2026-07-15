import { Separator, Tooltip } from '@heroui/react';
import { Mail, Moon, Settings, Shield, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { applyTheme } from '@/shared/utils/theme';

import { AccountSwitcher } from '@/shared/components/layout/AccountSwitcher';
import { ADMIN_PREFIXES } from '@/shared/config/nav';
import type { SessionUser } from '@/modules/auth/contracts/auth';
import { cn } from '@/shared/utils/cn';

interface RailItem{
    to: string;
    label: string;
    icon: LucideIcon;
    match?: string[];
}

interface AppRailProps{
    user: SessionUser | null;
    hasPanelAccess: boolean;
    onLogout: () => void | Promise<void>;
}

export function AppRail({ user, hasPanelAccess, onLogout }: AppRailProps) {
    const { pathname } = useLocation();
    const toggleTheme = () => {
        const isDark = document.documentElement.classList.contains('dark');
        applyTheme(isDark ? 'light' : 'dark');
    };

    const topItems: RailItem[] = [{ to: '/mail', label: 'Correo', icon: Mail }];
    if (hasPanelAccess) {
        topItems.push({
            to: '/dashboard',
            label: 'Administración',
            icon: Shield,
            match: ADMIN_PREFIXES,
        });
    }

    const isActive = (item: RailItem) => {
        if (pathname === item.to) return true;
        if (item.to === '/mail') return pathname.startsWith('/mail');
        return (item.match ?? []).some((p) => pathname.startsWith(p));
    };

    return (
        <aside className='flex w-14 shrink-0 flex-col items-center border-r bg-card py-3'>
            <div className='mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground'>
                <Mail className='h-4 w-4' />
            </div>

            <nav className='flex flex-1 flex-col items-center gap-1.5 pt-2'>
                {topItems.map((item) => (
                    <RailLink key={item.to} item={item} active={isActive(item)} />
                ))}
            </nav>

            <div className='flex flex-col items-center gap-1.5'>
                <Tooltip delay={0} closeDelay={0}>
                    <Tooltip.Trigger<'button'>
                        render={(props) => (
                            <button
                                {...props}
                                type='button'
                                onClick={toggleTheme}
                                aria-label='Cambiar tema'
                                className='relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground'
                            >
                                <Sun className='h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0' />
                                <Moon className='absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100' />
                            </button>
                        )}
                    />
                    <Tooltip.Content placement='right'>Cambiar tema</Tooltip.Content>
                </Tooltip>

                <RailLink
                    item={{ to: '/settings', label: 'Ajustes', icon: Settings }}
                    active={pathname.startsWith('/settings')}
                />

                <div className='mt-1 flex flex-col items-center pt-2'>
                    <Separator className='mb-2 w-6' />
                    <AccountSwitcher user={user} onLogout={onLogout} variant='compact' />
                </div>
            </div>
        </aside>
    );
}

function RailLink({ item, active }: { item: RailItem; active: boolean }) {
    const { icon: Icon, to, label } = item;
    return (
        <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger<'a'>
                render={(props) => (
                    <NavLink
                        {...props}
                        to={to}
                        aria-label={label}
                        className={cn(
                            'relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
                            active
                                ? 'bg-accent text-foreground'
                                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                        )}
                    >
                        <Icon className='h-5 w-5' />
                        {active && (
                            <span className='absolute left-0 h-5 w-0.5 -translate-x-[7px] rounded-full bg-primary' />
                        )}
                    </NavLink>
                )}
            />
            <Tooltip.Content placement='right'>{label}</Tooltip.Content>
        </Tooltip>
    );
}
