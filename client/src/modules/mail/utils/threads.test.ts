import { MessageSummary, MessageThread, ThreadPage } from '@/modules/mail/contracts/mail';
import { taggedWith, withFlag, withKeywords, withoutThread } from '@/modules/mail/utils/threads';
import { describe, expect, it } from 'vitest';

const message = (uid: number, extra: Partial<MessageSummary> = {}): MessageSummary => ({
    uid, subject: 'Hola', from: [], to: [], date: null, seen: false, flagged: false, answered: false, hasAttachments: false, keywords: [], preview: null, ...extra
});

const thread = (...messages: MessageSummary[]): MessageThread => ({
    uids: messages.map((item) => item.uid), messageCount: messages.length, unreadCount: messages.filter((item) => !item.seen).length,
    root: messages[0]!, latestDate: null, subject: 'Hola', participants: [], messages
});

const page: ThreadPage = { folder: 'INBOX', total: 2, page: 0, pageSize: 50, threads: [thread(message(1), message(2)), thread(message(3, { keywords: ['$label1'] }))] };

describe('thread page updates', () => {
    it('marks messages as read and recounts the unread ones', () => {
        const [first] = withFlag(page, [1, 2], '\\Seen', true).threads;
        expect(first?.unreadCount).toBe(0);
        expect(first?.root.seen).toBe(true);
    });

    it('drops a moved thread and lowers the total', () => {
        const next = withoutThread(page, [3]);
        expect(next.threads).toHaveLength(1);
        expect(next.total).toBe(1);
    });

    it('replaces the keywords of one message', () => {
        expect(withKeywords(page, 2, ['$label2']).threads[0]?.messages[1]?.keywords).toEqual(['$label2']);
    });

    it('keeps the threads that carry a tag', () => {
        expect(taggedWith(page.threads, '$label1').map((item) => item.uids)).toEqual([[3]]);
        expect(taggedWith(page.threads, null)).toHaveLength(2);
    });
});
