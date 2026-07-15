import {
    AtSign,
    Download,
    Globe,
    KeyRound,
    LayoutDashboard,
    Network,
    Server,
    ShieldCheck,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem{
    to: string;
    label: string;
    icon: LucideIcon;
    adminOnly?: boolean;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/domains', label: 'Dominios', icon: Globe },
    { to: '/users', label: 'Usuarios', icon: Users },
    { to: '/aliases', label: 'Alias', icon: AtSign },
    { to: '/alternatives', label: 'Alternativos', icon: Network, adminOnly: true },
    { to: '/relays', label: 'Relays', icon: Server, adminOnly: true },
    { to: '/tokens', label: 'Tokens', icon: KeyRound },
    { to: '/fetch', label: 'Cuentas externas', icon: Download },
    { to: '/admins', label: 'Administradores', icon: ShieldCheck, adminOnly: true },
];

/** Prefijos de ruta que pertenecen al panel de administración (usados para el estado activo). */
export const ADMIN_PREFIXES = ADMIN_NAV_ITEMS.map((item) => item.to);
