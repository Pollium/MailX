import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, patch, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export type SpecialUse = 'inbox' | 'drafts' | 'sent' | 'archive' | 'junk' | 'trash';

export type MailFlag = '\\Seen' | '\\Flagged';

export interface MailFolder{
    path: string;
    name: string;
    specialUse: SpecialUse | null;
    unread: number | null;
    total: number | null;
    level: number;
}

export interface MailAddress{
    name: string | null;
    address: string;
}

export interface MessageSummary{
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

export interface MessageThread{
    uids: number[];
    messageCount: number;
    unreadCount: number;
    root: MessageSummary;
    latestDate: string | null;
    subject: string;
    participants: MailAddress[];
    messages: MessageSummary[];
}

export interface ThreadPage{
    folder: string;
    total: number;
    page: number;
    pageSize: number;
    threads: MessageThread[];
}

export interface Attachment{
    partId: string;
    filename: string;
    contentType: string;
    size: number;
}

export interface MessageFull{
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

export interface MailTag{
    keyword: string;
    name: string;
    color: string;
}

export interface ThreadQuery{
    folder: string;
    page: number;
    pageSize: number;
    search?: string;
}

export interface InFolder{
    folder: string;
}

export interface AttachmentQuery extends InFolder{
    part: string;
}

export interface FolderInput{
    name: string & tags.MinLength<1>;
    parent: string;
}

export interface TagInput{
    name: string & tags.MinLength<1>;
    color: string;
}

export interface FlagInput extends InFolder{
    flag: MailFlag;
    value: boolean;
}

export interface MoveInput{
    fromFolder: string;
    toFolder: string;
}

export interface KeywordsInput extends InFolder{
    keywords: string[];
}

export interface OutgoingAttachment{
    filename: string;
    contentType: string;
    contentBase64: string;
}

export interface SendInput{
    to: (string & tags.Format<'email'>)[] & tags.MinItems<1>;
    cc: (string & tags.Format<'email'>)[];
    bcc: (string & tags.Format<'email'>)[];
    subject: string;
    text: string;
    attachments: OutgoingAttachment[];
    inReplyTo: string | null;
}

export const mailRoutes = {
    folders: get<MailFolder[]>('/mail/folders'),
    createFolder: post<FolderInput>('/mail/folders'),
    removeFolder: del<void, { path: string }>('/mail/folders'),
    threads: get<ThreadPage, ThreadQuery>('/mail/threads'),
    message: get<MessageFull, InFolder>('/mail/messages/:uid'),
    flag: patch<FlagInput>('/mail/messages/:uid/flag'),
    move: post<MoveInput>('/mail/messages/:uid/move'),
    remove: del<void, InFolder>('/mail/messages/:uid'),
    attachment: get<Blob, AttachmentQuery>('/mail/messages/:uid/attachment'),
    keywords: patch<KeywordsInput>('/mail/messages/:uid/tags'),
    tags: get<MailTag[]>('/mail/tags'),
    createTag: post<TagInput, MailTag>('/mail/tags'),
    removeTag: del<void, { keyword: string }>('/mail/tags'),
    send: post<SendInput>('/mail/send')
};

export const MailErrors = defineErrors({
    domain: 'Mail',
    causes: { MessageNotFound: 404, AttachmentNotFound: 404 }
});
