import { MailFlag, mailRoutes } from '@/modules/mail/contracts/mail';
import { FLAG_FIELD, withFlag, withKeywords, withoutThread } from '@/modules/mail/utils/threads';
import { Rollback, updateData } from '@pollium/readable-react/query/data';
import { call } from '@pollium/readable-react/http/call';
import { invalidate } from '@pollium/readable-react/query/useMutation';

export const refreshLists = () => invalidate(mailRoutes.threads, mailRoutes.folders);

const both = (...rollbacks: Rollback[]): Rollback => () => rollbacks.forEach((rollback) => rollback());

const settle = async (change: () => Promise<unknown>, rollback: Rollback): Promise<void> => {
    try{
        await change();
    }catch(error: unknown){
        rollback();
        throw error;
    }finally{
        void refreshLists();
    }
};

export const markOpened = (uids: number[]) => {
    updateData(mailRoutes.threads, (page) => withFlag(page, uids, '\\Seen', true));
    void invalidate(mailRoutes.folders);
};

export const setFlag = (folder: string, uids: number[], flag: MailFlag, value: boolean): Promise<void> => settle(
    () => Promise.all(uids.map((uid) => call(mailRoutes.flag, { path: { uid }, body: { folder, flag, value } }))),
    both(
        updateData(mailRoutes.threads, (page) => withFlag(page, uids, flag, value)),
        updateData(mailRoutes.message, (message) => uids.includes(message.uid) ? { ...message, [FLAG_FIELD[flag]]: value } : message)
    )
);

export const moveThread = (fromFolder: string, uids: number[], toFolder: string): Promise<void> => settle(
    () => Promise.all(uids.map((uid) => call(mailRoutes.move, { path: { uid }, body: { fromFolder, toFolder } }))),
    updateData(mailRoutes.threads, (page) => withoutThread(page, uids))
);

export const removeThread = (folder: string, uids: number[]): Promise<void> => settle(
    () => Promise.all(uids.map((uid) => call(mailRoutes.remove, { path: { uid }, query: { folder } }))),
    updateData(mailRoutes.threads, (page) => withoutThread(page, uids))
);

export const setKeywords = (folder: string, uid: number, keywords: string[]): Promise<void> => settle(
    () => call(mailRoutes.keywords, { path: { uid }, body: { folder, keywords } }),
    both(
        updateData(mailRoutes.threads, (page) => withKeywords(page, uid, keywords)),
        updateData(mailRoutes.message, (message) => message.uid === uid ? { ...message, keywords } : message)
    )
);
