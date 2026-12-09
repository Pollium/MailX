import { alova } from '@/app/alova';
import { env } from '@/shared/config/env';
import type {
    CreateTagInput,
    MailFlag,
    MailFolder,
    MailQuota,
    MailTag,
    MessageFull,
    SendMessageInput,
    ThreadPage,
} from '@/modules/mail-legacy/contracts/mail';

interface SetFlagInput {
    folder: string;
    uid: number;
    flag: MailFlag;
    value: boolean;
}

interface MoveMessageInput {
    uid: number;
    fromFolder: string;
    toFolder: string;
}

interface DeleteMessageInput {
    folder: string;
    uid: number;
}

interface SetMessageTagsInput {
    uid: number;
    folder: string;
    keywords: string[];
}

interface CreateFolderApiInput {
    name: string;
    parent?: string | null;
}

// Methods alova para EXACTAMENTE los endpoints que llamaba features/mail/api.ts.
export const mailApi = {
    folders: () => alova.Get<MailFolder[]>('/mail/folders'),

    threads: (folder: string, page: number, pageSize: number, search: string) => {
        const params = new URLSearchParams({
            folder,
            page: String(page),
            pageSize: String(pageSize),
        });
        if (search) params.set('search', search);
        return alova.Get<ThreadPage>(`/mail/threads?${params.toString()}`);
    },

    message: (folder: string, uid: number) =>
        alova.Get<MessageFull>(
            `/mail/messages/${uid}?folder=${encodeURIComponent(folder)}`,
        ),

    setFlag: ({ folder, uid, flag, value }: SetFlagInput) =>
        alova.Patch<void>(`/mail/messages/${uid}/flag`, { folder, flag, value }),

    move: ({ uid, fromFolder, toFolder }: MoveMessageInput) =>
        alova.Post<void>(`/mail/messages/${uid}/move`, { fromFolder, toFolder }),

    remove: ({ folder, uid }: DeleteMessageInput) =>
        alova.Delete<void>(
            `/mail/messages/${uid}?folder=${encodeURIComponent(folder)}`,
        ),

    send: (input: SendMessageInput) => alova.Post<void>('/mail/send', input),

    tags: () => alova.Get<MailTag[]>('/mail/tags'),

    createTag: (input: CreateTagInput) => alova.Post<MailTag>('/mail/tags', input),

    deleteTag: (keyword: string) =>
        alova.Delete<void>(`/mail/tags?keyword=${encodeURIComponent(keyword)}`),

    setMessageTags: ({ uid, folder, keywords }: SetMessageTagsInput) =>
        alova.Patch<void>(`/mail/messages/${uid}/tags`, { folder, keywords }),

    createFolder: ({ name, parent }: CreateFolderApiInput) =>
        alova.Post<void>('/mail/folders', { name, parent: parent ?? null }),

    deleteFolder: (path: string) =>
        alova.Delete<void>(`/mail/folders?path=${encodeURIComponent(path)}`),

    // Cuota del buzón (endpoint real /me, mismo que usa settings).
    quota: () => alova.Get<MailQuota>('/me'),
};

// URL de descarga directa de un adjunto (se usa como href, no via alova). Va por
// partId: el nombre no identifica la parte (adjuntos sin nombre o repetidos).
export function attachmentUrl(folder: string, uid: number, partId: string): string {
    return `${env.apiUrl}/mail/messages/${uid}/attachment?folder=${encodeURIComponent(
        folder,
    )}&part=${encodeURIComponent(partId)}`;
}
