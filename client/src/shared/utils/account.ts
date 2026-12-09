import { Role } from '@/modules/auth/contracts/auth';

export const ROLE_LABEL: Record<Role, string> = {
    global_admin: 'Administrador global',
    domain_manager: 'Gestor de dominio',
    user: 'Usuario'
};

export const localPart = (email: string): string => email.split('@')[0] ?? email;

export const domainOf = (email: string): string => email.split('@')[1] ?? '';
