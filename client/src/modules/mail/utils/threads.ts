import { MailFlag, MessageSummary, MessageThread, ThreadPage } from '@/modules/mail/contracts/mail';

export const FLAG_FIELD: Record<MailFlag, 'seen' | 'flagged'> = { '\\Seen': 'seen', '\\Flagged': 'flagged' };

const patched = (thread: MessageThread, uids: number[], change: (message: MessageSummary) => MessageSummary): MessageThread => {
    const touch = (message: MessageSummary) => uids.includes(message.uid) ? change(message) : message;
    const messages = thread.messages.map(touch);
    return { ...thread, root: touch(thread.root), messages, unreadCount: messages.filter((message) => !message.seen).length };
};

const mapThreads = (page: ThreadPage, uids: number[], change: (message: MessageSummary) => MessageSummary): ThreadPage => ({
    ...page,
    threads: page.threads.map((thread) => thread.uids.some((uid) => uids.includes(uid)) ? patched(thread, uids, change) : thread)
});

export const withFlag = (page: ThreadPage, uids: number[], flag: MailFlag, value: boolean): ThreadPage =>
    mapThreads(page, uids, (message) => ({ ...message, [FLAG_FIELD[flag]]: value }));

export const withKeywords = (page: ThreadPage, uid: number, keywords: string[]): ThreadPage =>
    mapThreads(page, [uid], (message) => ({ ...message, keywords }));

export const withoutThread = (page: ThreadPage, uids: number[]): ThreadPage => {
    const threads = page.threads.filter((thread) => !thread.uids.some((uid) => uids.includes(uid)));
    return { ...page, threads, total: page.total - (page.threads.length - threads.length) };
};

export const threadWith = (threads: MessageThread[], uid: number): MessageThread | undefined =>
    threads.find((thread) => thread.uids.includes(uid));

export const latestOf = (thread: MessageThread): MessageSummary => thread.messages.at(-1) ?? thread.root;

export const isFlagged = (thread: MessageThread): boolean => thread.messages.some((message) => message.flagged);

export const keywordsOf = (thread: MessageThread): string[] => [...new Set(thread.messages.flatMap((message) => message.keywords))];

export const taggedWith = (threads: MessageThread[], tag: string | null): MessageThread[] =>
    tag === null ? threads : threads.filter((thread) => keywordsOf(thread).includes(tag));
