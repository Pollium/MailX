import {
    Archive,
    FileText,
    Folder,
    Inbox,
    Send,
    ShieldAlert,
    Trash2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ApiError } from '@/shared/services/ApiError';
import type { MailAddress } from '@/modules/mail-legacy/contracts/mail';

export function folderIcon(specialUse: string | null): LucideIcon {
    switch (specialUse) {
        case 'inbox':
            return Inbox;
        case 'sent':
            return Send;
        case 'drafts':
            return FileText;
        case 'trash':
            return Trash2;
        case 'junk':
            return ShieldAlert;
        case 'archive':
            return Archive;
        default:
            return Folder;
    }
}

export function addressLabel(addr: MailAddress | undefined): string {
    if (!addr) return '—';
    return addr.name?.trim() || addr.address;
}

export function addressList(addrs: MailAddress[]): string {
    if (addrs.length === 0) return '—';
    return addrs
        .map((a) => (a.name?.trim() ? `${a.name} <${a.address}>` : a.address))
        .join(', ');
}

export function formatAddress(addr: MailAddress): string {
    return addr.name?.trim() ? `${addr.name} <${addr.address}>` : addr.address;
}

export function initials(addr: MailAddress | undefined): string {
    if (!addr) return '?';
    const source = addr.name?.trim() || addr.address;
    if (!source) return '?';
    const words = source.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && addr.name?.trim()) {
        return (words[0]![0]! + words[1]![0]!).toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
}

export function avatarGradient(seed: string): string {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
        hash |= 0;
    }
    const hue = Math.abs(hash) % 360;
    return `linear-gradient(135deg, hsl(${hue} 78% 62%), hsl(${(hue + 42) % 360} 72% 48%))`;
}

// Mensaje de error unificado (reemplaza al apiErrorMessage del antiguo lib/api).
export function errorMessage(error: unknown, fallback: string): string {
    return error instanceof ApiError ? error.message : fallback;
}

export const TAG_COLORS = [
    { name: 'Rojo', value: '#ef4444' },
    { name: 'Naranja', value: '#f97316' },
    { name: 'Amarillo', value: '#eab308' },
    { name: 'Verde', value: '#22c55e' },
    { name: 'Azul', value: '#3b82f6' },
    { name: 'Morado', value: '#a855f7' },
    { name: 'Rosa', value: '#ec4899' },
] as const;
