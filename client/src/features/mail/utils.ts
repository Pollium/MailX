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
import type { MailAddress } from '@/shared';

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

export function avatarColor(seed: string): string {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
        hash |= 0;
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue} 65% 45%)`;
}

export function formatListDate(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    const sameYear = d.getFullYear() === now.getFullYear();
    return d.toLocaleDateString(
        [],
        sameYear
            ? { day: '2-digit', month: 'short' }
            : { day: '2-digit', month: 'short', year: 'numeric' },
    );
}

export function formatFullDate(iso: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString([], {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatBytes(bytes: number, opts?: { zeroAs?: string }): string {
    if (bytes <= 0) return opts?.zeroAs ?? '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1,
    );
    const value = bytes / 1024 ** i;
    return `${value.toFixed(value < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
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

