import * as React from 'react';
import { ChevronsUpDown, LogOut } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/auth/auth-context';
import { accountColor, accountInitials, ROLE_LABEL } from '@/auth/account-utils';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface AccountSwitcherProps {
    variant?: 'full' | 'compact';
}

export function AccountSwitcher({
    variant = 'full',
}: AccountSwitcherProps) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [open, setOpen] = React.useState(false);

    if (!user) return null;

    const onLogout = async () => {
        setOpen(false);
        await logout();
        queryClient.clear();
        navigate('/login', { replace: true });
    };

    return (
        <Popover
            open={open}
            onOpenChange={setOpen}
            className={variant === 'full' ? 'w-full' : undefined}
        >
            <PopoverTrigger
                className={cn(
                    variant === 'full'
                        ? 'flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-accent'
                        : 'flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-accent',
                    'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                )}
                aria-label="Menú de cuenta"
            >
                <AccountAvatar email={user.email} />
                {variant === 'full' && (
                    <>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-foreground">
                                {user.email.split('@')[0]}
                            </span>
                            <span className="block truncate text-xs text-muted-foreground">
                                {user.email}
                            </span>
                        </span>
                        <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </>
                )}
            </PopoverTrigger>

            <PopoverContent
                side={variant === 'compact' ? 'right' : 'bottom'}
                align="end"
                className="w-72 p-1.5"
            >
                <div className="flex items-center gap-2.5 px-2 py-2">
                    <AccountAvatar email={user.email} />
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">
                            {user.email}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                            {ROLE_LABEL[user.role]}
                        </span>
                    </span>
                </div>

                <div className="my-1 h-px bg-border" />

                <button
                    type="button"
                    onClick={() => void onLogout()}
                    className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent"
                >
                    <LogOut className="h-4 w-4" />
                    Cerrar sesión
                </button>
            </PopoverContent>
        </Popover>
    );
}

export function AccountAvatar({ email }: { email: string }) {
    return (
        <span
            className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white h-8 w-8 text-xs"
            style={{ backgroundColor: accountColor(email) }}
        >
            {accountInitials(email)}
        </span>
    );
}
