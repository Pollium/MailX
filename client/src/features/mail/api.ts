import {
    useMutation,
    useQueries,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import type {
    CreateTagInput,
    MailFolder,
    MailTag,
    MessageFull,
    SendMessageInput,
    ThreadPage,
} from '@/shared';

import { api } from '@/lib/api';

const MAIL_KEY = ['mail'] as const;

export type MailFlag = '\\Seen' | '\\Flagged';

export function useFolders() {
    return useQuery({
        queryKey: [...MAIL_KEY, 'folders'],
        queryFn: () => api.get<MailFolder[]>('/mail/folders'),
    });
}

export function useThreads(
    folder: string,
    page: number,
    pageSize: number,
    search: string,
) {
    return useQuery({
        queryKey: [...MAIL_KEY, 'threads', folder, page, pageSize, search],
        queryFn: () => {
            const params = new URLSearchParams({
                folder,
                page: String(page),
                pageSize: String(pageSize),
            });
            if (search) params.set('search', search);
            return api.get<ThreadPage>(`/mail/threads?${params.toString()}`);
        },
        enabled: Boolean(folder),
        placeholderData: (prev) => prev,
    });
}

export function useMessage(folder: string, uid: number | null) {
    return useQuery({
        queryKey: [...MAIL_KEY, 'message', folder, uid],
        queryFn: () =>
            api.get<MessageFull>(
                `/mail/messages/${uid}?folder=${encodeURIComponent(folder)}`,
            ),
        enabled: Boolean(folder) && uid != null,
    });
}

export function useThreadMessages(folder: string, uids: number[]) {
    const results = useQueries({
        queries: uids.map((uid) => ({
            queryKey: [...MAIL_KEY, 'message', folder, uid],
            queryFn: () =>
                api.get<MessageFull>(
                    `/mail/messages/${uid}?folder=${encodeURIComponent(folder)}`,
                ),
            enabled: Boolean(folder) && uid != null,
        })),
    });
    const isLoading = results.some((r) => r.isLoading);
    const isError = results.some((r) => r.isError);
    const error = results.find((r) => r.isError)?.error;
    const messages = results
        .map((r) => r.data)
        .filter((m): m is MessageFull => Boolean(m));
    return { messages, isLoading, isError, error };
}

function useInvalidateMail() {
    const qc = useQueryClient();
    return () => {
        void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'messages'] });
        void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'threads'] });
        void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'folders'] });
    };
}

export function useSetFlag() {
    const invalidate = useInvalidateMail();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({
            folder,
            uid,
            flag,
            value,
        }: {
            folder: string;
            uid: number;
            flag: MailFlag;
            value: boolean;
        }) => api.patch<void>(`/mail/messages/${uid}/flag`, { folder, flag, value }),
        onSuccess: (_data, vars) => {
            invalidate();
            void qc.invalidateQueries({
                queryKey: [...MAIL_KEY, 'message', vars.folder, vars.uid],
            });
        },
    });
}

export function useMoveMessage() {
    const invalidate = useInvalidateMail();
    return useMutation({
        mutationFn: ({
            uid,
            fromFolder,
            toFolder,
        }: {
            uid: number;
            fromFolder: string;
            toFolder: string;
        }) =>
            api.post<void>(`/mail/messages/${uid}/move`, { fromFolder, toFolder }),
        onSuccess: invalidate,
    });
}

export function useDeleteMessage() {
    const invalidate = useInvalidateMail();
    return useMutation({
        mutationFn: ({ folder, uid }: { folder: string; uid: number }) =>
            api.del<void>(
                `/mail/messages/${uid}?folder=${encodeURIComponent(folder)}`,
            ),
        onSuccess: invalidate,
    });
}

export function useSendMessage() {
    return useMutation({
        mutationFn: (input: SendMessageInput) =>
            api.post<void>('/mail/send', input),
    });
}

export function useTags() {
    return useQuery({
        queryKey: [...MAIL_KEY, 'tags'],
        queryFn: () => api.get<MailTag[]>('/mail/tags'),
    });
}

export function useCreateTag() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input: CreateTagInput) =>
            api.post<MailTag>('/mail/tags', input),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'tags'] });
        },
    });
}

export function useDeleteTag() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (keyword: string) =>
            api.del<void>(`/mail/tags?keyword=${encodeURIComponent(keyword)}`),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'tags'] });
        },
    });
}

export function useSetMessageTags() {
    const invalidate = useInvalidateMail();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({
            uid,
            folder,
            keywords,
        }: {
            uid: number;
            folder: string;
            keywords: string[];
        }) => api.patch<void>(`/mail/messages/${uid}/tags`, { folder, keywords }),
        onSuccess: (_data, vars) => {
            invalidate();
            void qc.invalidateQueries({
                queryKey: [...MAIL_KEY, 'message', vars.folder, vars.uid],
            });
        },
    });
}

export function useCreateFolder() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ name, parent }: { name: string; parent?: string | null }) =>
            api.post<void>('/mail/folders', { name, parent: parent ?? null }),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'folders'] });
        },
    });
}

export function useDeleteFolder() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (path: string) =>
            api.del<void>(`/mail/folders?path=${encodeURIComponent(path)}`),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: [...MAIL_KEY, 'folders'] });
        },
    });
}

export function attachmentUrl(
    folder: string,
    uid: number,
    filename: string,
): string {
    return `/api/mail/messages/${uid}/attachment?folder=${encodeURIComponent(folder)}&filename=${encodeURIComponent(filename)}`;
}
