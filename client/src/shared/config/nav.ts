import { ArrowLeft, AtSign, Download, Forward, Globe, House, Inbox, KeyRound, LucideIcon, Network, Palette, Plane, Server, Settings, ShieldCheck, ShieldHalf, User, Users } from 'lucide-react';

export interface Place{
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
}

export interface PlaceGroup{
    title: string;
    places: Place[];
}

export const MAIL_PLACE: Place = { to: '/mail', label: 'Correo', icon: Inbox };

export const SETTINGS_PLACE: Place = { to: '/settings', label: 'Ajustes', icon: Settings };

export const BACK_PLACE: Place = { to: '/mail', label: 'Volver al correo', icon: ArrowLeft };

export const HOME_PLACE: Place = { to: '/dashboard', label: 'Inicio', icon: House };

export const MANAGER_GROUP: PlaceGroup = {
    title: 'Administración',
    places: [
        HOME_PLACE,
        { to: '/domains', label: 'Dominios', icon: Globe },
        { to: '/users', label: 'Usuarios', icon: Users },
        { to: '/aliases', label: 'Alias', icon: AtSign },
        { to: '/tokens', label: 'Tokens', icon: KeyRound },
        { to: '/fetch', label: 'Cuentas externas', icon: Download }
    ]
};

export const SERVER_GROUP: PlaceGroup = {
    title: 'Servidor',
    places: [
        { to: '/alternatives', label: 'Dominios alternativos', icon: Network },
        { to: '/relays', label: 'Relays', icon: Server },
        { to: '/admins', label: 'Administradores', icon: ShieldCheck }
    ]
};

export const SETTINGS_GROUPS: PlaceGroup[] = [
    {
        title: 'Cuenta',
        places: [
            { to: '/settings', label: 'Perfil', icon: User, end: true },
            { to: '/settings/password', label: 'Contraseña', icon: KeyRound },
            { to: '/settings/appearance', label: 'Apariencia', icon: Palette }
        ]
    },
    {
        title: 'Correo',
        places: [
            { to: '/settings/vacation', label: 'Respuesta automática', icon: Plane },
            { to: '/settings/forwarding', label: 'Reenvío', icon: Forward },
            { to: '/settings/spam', label: 'Antispam', icon: ShieldHalf }
        ]
    }
];
