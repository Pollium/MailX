import { z } from 'zod';

export interface MailFolder {
    path: string;
    name: string;
    specialUse: string | null;
    unread: number | null;
    total: number | null;
    level: number;
}

export interface MailAddress {
    name: string | null;
    address: string;
}

export interface MessageSummary {
    uid: number;
    subject: string;
    from: MailAddress[];
    to: MailAddress[];
    date: string | null;
    seen: boolean;
    flagged: boolean;
    answered: boolean;
    hasAttachments: boolean;
    keywords: string[];
    preview: string | null;
}

export interface MessageThread {
    uids: number[];
    messageCount: number;
    unreadCount: number;
    root: MessageSummary;
    latestDate: string | null;
    subject: string;
    participants: MailAddress[];
    messages: MessageSummary[];
}

export interface ThreadPage {
    folder: string;
    total: number;
    page: number;
    pageSize: number;
    threads: MessageThread[];
}

export interface Attachment {
    partId: string;
    filename: string;
    contentType: string;
    size: number;
}

export interface MessageFull {
    uid: number;
    messageId: string | null;
    subject: string;
    from: MailAddress[];
    to: MailAddress[];
    cc: MailAddress[];
    replyTo: MailAddress[];
    date: string | null;
    seen: boolean;
    flagged: boolean;
    keywords: string[];
    html: string | null;
    text: string | null;
    attachments: Attachment[];
}

export interface MailTag {
    keyword: string;
    name: string;
    color: string;
}

export interface CreateTagInput {
    name: string;
    color: string;
}

export interface CreateFolderInput {
    name: string;
    parent?: string | null;
}

export interface OutgoingAttachment {
    filename: string;
    contentType: string;
    contentBase64: string;
}

export const sendMessageSchema = z.object({
    to: z.array(z.string().email()).min(1, 'Al menos un destinatario'),
    cc: z.array(z.string().email()).default([]),
    bcc: z.array(z.string().email()).default([]),
    subject: z.string().default(''),
    text: z.string().default(''),
    html: z.string().nullable().optional(),
    attachments: z
        .array(
            z.object({
                filename: z.string(),
                contentType: z.string().default('application/octet-stream'),
                contentBase64: z.string(),
            }),
        )
        .default([]),
    inReplyTo: z.string().nullable().optional(),
});
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
