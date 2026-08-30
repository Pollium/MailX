import {
    ArrowLeft,
    AtSign,
    Download,
    Forward,
    Globe,
    KeyRound,
    LayoutDashboard,
    Mail,
    Network,
    Palette,
    Plane,
    Server,
    ShieldCheck,
    User,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem{
    to: string;
    label: string;
    icon: LucideIcon;
    adminOnly?: boolean;
    end?: boolean;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/domains', label: 'Dominios', icon: Globe, end: false },
    { to: '/users', label: 'Usuarios', icon: Users },
    { to: '/aliases', label: 'Alias', icon: AtSign },
    { to: '/alternatives', label: 'Alternativos', icon: Network, adminOnly: true },
    { to: '/relays', label: 'Relays', icon: Server, adminOnly: true },
    { to: '/tokens', label: 'Tokens', icon: KeyRound },
    { to: '/fetch', label: 'Cuentas externas', icon: Download },
    { to: '/admins', label: 'Administradores', icon: ShieldCheck, adminOnly: true },
];

export const MAIL_NAV_ITEM: NavItem = { to: '/mail', label: 'Correo', icon: Mail };

export const SETTINGS_NAV_ITEMS: NavItem[] = [
    { to: '/settings', label: 'Cuenta', icon: User },
    { to: '/settings/password', label: 'Contraseña', icon: KeyRound },
    { to: '/settings/appearance', label: 'Tema y vista', icon: Palette },
    { to: '/settings/vacation', label: 'Respuesta automática', icon: Plane },
    { to: '/settings/forwarding', label: 'Reenvío', icon: Forward },
    { to: '/settings/spam', label: 'Antispam', icon: ShieldCheck },
];

export const SETTINGS_BACK_ITEM: NavItem = { to: '/mail', label: 'Volver', icon: ArrowLeft };
