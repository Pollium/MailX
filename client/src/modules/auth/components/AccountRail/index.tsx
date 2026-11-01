import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { accountColor, accountInitials } from '@/shared/utils/account';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useAccountUnread } from '@/modules/auth/store/unread';
import { useAccountDialog } from '@/modules/auth/store/accountDialog';
import { useAccountSwitch } from '@/modules/auth/hooks/useAccountSwitch';

interface AccountRailProps {
    // No leídos de la cuenta activa según la lista de carpetas, más al día que el
    // contador que se pide cada pocos minutos.
    activeUnread?: number | null;
}

// Columna de avatares a la izquierda de las carpetas para cambiar de cuenta con un
// clic. Solo aparece con dos cuentas o más: con una, la interfaz no cambia.
export function AccountRail({ activeUnread }: AccountRailProps) {
    const accounts = useAuthStore((s) => s.accounts);
    const activeSlot = useAuthStore((s) => s.activeSlot);
    const maxAccounts = useAuthStore((s) => s.maxAccounts);
    const unread = useAccountUnread((s) => s.bySlot);
    const openAdd = useAccountDialog((s) => s.openAdd);
    const switchTo = useAccountSwitch();

    if (accounts.length < 2) return null;

    const full = accounts.length >= maxAccounts;

    return (
        <nav
            aria-label='Cuentas'
            className='relative z-20 flex w-16 shrink-0 flex-col items-center gap-2.5 border-r border-border bg-canvas py-3'
        >
            {accounts.map((account) => {
                const active = account.slot === activeSlot;
                const count = active && activeUnread != null ? activeUnread : unread[account.slot];
                const label = account.expired
                    ? `${account.email} · sesión caducada`
                    : `${account.email}${count ? ` · ${count} sin leer` : ''}`;
                return (
                    <div key={account.slot} className='group relative flex w-16 justify-center'>
                        <span
                            aria-hidden='true'
                            className={cn(
                                'absolute left-0 top-1/2 w-1 -translate-y-1/2 rounded-r bg-foreground transition-[height] duration-150 motion-reduce:transition-none',
                                active ? 'h-7' : 'h-0 group-hover:h-2.5',
                            )}
                        />
                        <button
                            type='button'
                            aria-label={label}
                            aria-current={active ? 'true' : undefined}
                            onClick={() => switchTo(account.slot)}
                            className='relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'
                        >
                            <span
                                className={cn(
                                    'flex size-10 items-center justify-center text-[13px] font-semibold text-white transition-[border-radius] duration-150 motion-reduce:transition-none',
                                    active ? 'rounded-[13px]' : 'rounded-full group-hover:rounded-[13px]',
                                    account.expired && 'opacity-55 grayscale',
                                )}
                                style={{ backgroundColor: accountColor(account.email) }}
                            >
                                {accountInitials(account.email)}
                            </span>
                            {account.expired ? (
                                <RailBadge tone='warn'>!</RailBadge>
                            ) : count ? (
                                <RailBadge>{count > 99 ? '99+' : count}</RailBadge>
                            ) : null}
                        </button>
                        <RailTip>{label}</RailTip>
                    </div>
                );
            })}

            <span aria-hidden='true' className='h-px w-7 bg-border' />

            <div className='group relative flex w-16 justify-center'>
                <button
                    type='button'
                    aria-label='Añadir otra cuenta'
                    disabled={full}
                    onClick={openAdd}
                    className={cn(
                        'flex size-10 items-center justify-center rounded-full border-[1.5px] border-dashed border-muted-foreground text-muted-foreground transition-[border-radius,color,border-color] duration-150',
                        'enabled:hover:rounded-[13px] enabled:hover:border-solid enabled:hover:border-foreground enabled:hover:text-foreground',
                        'disabled:cursor-not-allowed disabled:opacity-50',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
                    )}
                >
                    <Plus className='size-[18px]' />
                </button>
                <RailTip>{full ? `Máximo ${maxAccounts} cuentas` : 'Añadir otra cuenta'}</RailTip>
            </div>
        </nav>
    );
}

function RailBadge({ children, tone }: { children: ReactNode; tone?: 'warn' }) {
    return (
        <span
            aria-hidden='true'
            className={cn(
                'absolute -bottom-[3px] -right-[5px] flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-canvas px-[5px] text-[11px] font-semibold tabular-nums text-white',
                tone === 'warn' ? 'bg-amber-500' : 'bg-red-600',
            )}
        >
            {children}
        </span>
    );
}

function RailTip({ children }: { children: ReactNode }) {
    return (
        <span
            aria-hidden='true'
            className='pointer-events-none absolute left-[58px] top-1/2 z-30 -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1 text-xs text-background opacity-0 shadow-md transition-opacity duration-100 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100'
        >
            {children}
        </span>
    );
}
