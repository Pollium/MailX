import {
    object,
    string,
    number,
    boolean,
    array,
    nullable,
    optional,
    pipe,
    email,
    minLength,
} from 'valibot';
import type { InferOutput } from 'valibot';

// Puerto valibot de shared/mail.ts (antes zod). Cada forma expone su esquema y el
// tipo InferOutput asociado, que es la fuente de verdad del módulo mail.

export const MailFolderSchema = object({
    path: string(),
    name: string(),
    specialUse: nullable(string()),
    unread: nullable(number()),
    total: nullable(number()),
    level: number(),
});
export type MailFolder = InferOutput<typeof MailFolderSchema>;

export const MailAddressSchema = object({
    name: nullable(string()),
    address: string(),
});
export type MailAddress = InferOutput<typeof MailAddressSchema>;

export const MessageSummarySchema = object({
    uid: number(),
    subject: string(),
    from: array(MailAddressSchema),
    to: array(MailAddressSchema),
    date: nullable(string()),
    seen: boolean(),
    flagged: boolean(),
    answered: boolean(),
    hasAttachments: boolean(),
    keywords: array(string()),
    preview: nullable(string()),
});
export type MessageSummary = InferOutput<typeof MessageSummarySchema>;

export const MessageThreadSchema = object({
    uids: array(number()),
    messageCount: number(),
    unreadCount: number(),
    root: MessageSummarySchema,
    latestDate: nullable(string()),
    subject: string(),
    participants: array(MailAddressSchema),
    messages: array(MessageSummarySchema),
});
export type MessageThread = InferOutput<typeof MessageThreadSchema>;

export const ThreadPageSchema = object({
    folder: string(),
    total: number(),
    page: number(),
    pageSize: number(),
    threads: array(MessageThreadSchema),
});
export type ThreadPage = InferOutput<typeof ThreadPageSchema>;

export const AttachmentSchema = object({
    partId: string(),
    filename: string(),
    contentType: string(),
    size: number(),
});
export type Attachment = InferOutput<typeof AttachmentSchema>;

export const MessageFullSchema = object({
    uid: number(),
    messageId: nullable(string()),
    subject: string(),
    from: array(MailAddressSchema),
    to: array(MailAddressSchema),
    cc: array(MailAddressSchema),
    replyTo: array(MailAddressSchema),
    date: nullable(string()),
    seen: boolean(),
    flagged: boolean(),
    keywords: array(string()),
    html: nullable(string()),
    text: nullable(string()),
    attachments: array(AttachmentSchema),
});
export type MessageFull = InferOutput<typeof MessageFullSchema>;

export const MailTagSchema = object({
    keyword: string(),
    name: string(),
    color: string(),
});
export type MailTag = InferOutput<typeof MailTagSchema>;

export const CreateTagSchema = object({
    name: string(),
    color: string(),
});
export type CreateTagInput = InferOutput<typeof CreateTagSchema>;

export const CreateFolderSchema = object({
    name: string(),
    parent: optional(nullable(string())),
});
export type CreateFolderInput = InferOutput<typeof CreateFolderSchema>;

export const OutgoingAttachmentSchema = object({
    filename: string(),
    contentType: string(),
    contentBase64: string(),
});
export type OutgoingAttachment = InferOutput<typeof OutgoingAttachmentSchema>;

export const SendMessageSchema = object({
    to: pipe(array(pipe(string(), email())), minLength(1, 'Al menos un destinatario')),
    cc: optional(array(pipe(string(), email())), []),
    bcc: optional(array(pipe(string(), email())), []),
    subject: optional(string(), ''),
    text: optional(string(), ''),
    html: optional(nullable(string())),
    attachments: optional(
        array(
            object({
                filename: string(),
                contentType: optional(string(), 'application/octet-stream'),
                contentBase64: string(),
            }),
        ),
        [],
    ),
    inReplyTo: optional(nullable(string())),
});
export type SendMessageInput = InferOutput<typeof SendMessageSchema>;

// Subconjunto de /me con la cuota, consumido por QuotaBar.
export const MailQuotaSchema = object({
    quotaBytes: number(),
    quotaBytesUsed: number(),
});
export type MailQuota = InferOutput<typeof MailQuotaSchema>;

// Formularios de creación (solo el campo con Field; color/carpeta padre van aparte).
export const CreateFolderFormSchema = object({
    name: pipe(string(), minLength(1, 'Escribe un nombre de carpeta.')),
});
export type CreateFolderFormInput = InferOutput<typeof CreateFolderFormSchema>;

export const CreateTagFormSchema = object({
    name: pipe(string(), minLength(1, 'Escribe un nombre de etiqueta.')),
});
export type CreateTagFormInput = InferOutput<typeof CreateTagFormSchema>;

export type MailFlag = '\\Seen' | '\\Flagged';
