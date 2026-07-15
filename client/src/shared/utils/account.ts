import type { Role } from '@/modules/auth/contracts/auth';

export const ROLE_LABEL: Record<Role, string> = {
    global_admin: 'Administrador global',
    domain_manager: 'Gestor de dominio',
    user: 'Usuario',
};

export function accountInitials(email: string): string {
    const local = email.split('@')[0] ?? email;
    const parts = local.split(/[._-]+/).filter(Boolean);
    if (parts.length >= 2) {
        return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
    }
    return local.slice(0, 2).toUpperCase();
}

export function accountColor(email: string): string {
    let hash = 0;
    for (let i = 0; i < email.length; i += 1) {
        hash = email.charCodeAt(i) + ((hash << 5) - hash);
        hash |= 0;
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue} 60% 45%)`;
}
