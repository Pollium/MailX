import { MailFolder, SpecialUse } from '@/modules/mail/contracts/mail';
import { Archive, FileText, Folder, Inbox, LucideIcon, Send, ShieldAlert, Trash2 } from 'lucide-react';

export const INBOX = 'INBOX';

const SPECIAL: Record<SpecialUse, { label: string; icon: LucideIcon; order: number }> = {
    inbox: { label: 'Recibidos', icon: Inbox, order: 0 },
    drafts: { label: 'Borradores', icon: FileText, order: 1 },
    sent: { label: 'Enviados', icon: Send, order: 2 },
    archive: { label: 'Archivo', icon: Archive, order: 3 },
    junk: { label: 'Spam', icon: ShieldAlert, order: 4 },
    trash: { label: 'Papelera', icon: Trash2, order: 5 }
};

export const labelOf = (folder: MailFolder | undefined): string =>
    folder === undefined ? 'Correo' : folder.specialUse === null ? folder.name : SPECIAL[folder.specialUse].label;

export const iconOf = (folder: MailFolder | undefined): LucideIcon =>
    folder?.specialUse == null ? Folder : SPECIAL[folder.specialUse].icon;

export const specialFolders = (folders: MailFolder[]): MailFolder[] =>
    folders.filter((folder) => folder.specialUse !== null).sort((a, b) => SPECIAL[a.specialUse!].order - SPECIAL[b.specialUse!].order);

export const customFolders = (folders: MailFolder[]): MailFolder[] =>
    folders.filter((folder) => folder.specialUse === null);

export const findSpecial = (folders: MailFolder[], use: SpecialUse): MailFolder | undefined =>
    folders.find((folder) => folder.specialUse === use);

export const isOutgoing = (folder: MailFolder | undefined): boolean =>
    folder?.specialUse === 'sent' || folder?.specialUse === 'drafts';

export const canMoveTo = (from: MailFolder | undefined, use: 'archive' | 'junk'): boolean =>
    from?.specialUse !== use && from?.specialUse !== 'trash';
