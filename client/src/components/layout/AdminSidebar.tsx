import { NavLink } from 'react-router-dom';

import { useAuth } from '@/auth/auth-context';
import { ADMIN_NAV_ITEMS } from '@/components/layout/nav-config';
import { cn } from '@/lib/utils';

export function AdminSidebar() {
    const { user } = useAuth();
    const isGlobalAdmin = user?.role === 'global_admin';

    const items = ADMIN_NAV_ITEMS.filter((item) =>
        item.adminOnly ? isGlobalAdmin : true,
    );

    return (
        <aside className="hidden w-56 shrink-0 flex-col border-r bg-card/40 md:flex">
            <div className="flex h-14 items-center px-5">
                <span className="text-sm font-semibold tracking-tight">
                    Administración
                </span>
            </div>
            <nav className="flex flex-col gap-0.5 px-3 pb-3">
                <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    General
                </p>
                {items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-accent text-foreground'
                                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                            )
                        }
                    >
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
