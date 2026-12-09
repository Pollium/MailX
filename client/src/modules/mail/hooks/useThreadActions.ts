import { MailFolder, mailRoutes } from '@/modules/mail/contracts/mail';
import { useMailbox } from '@/modules/mail/hooks/useMailbox';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { moveThread, removeThread, setFlag } from '@/modules/mail/services/threads';
import { canMoveTo, findSpecial, labelOf } from '@/modules/mail/utils/folders';
import { notify } from '@/shared/services/toast';
import { useQuery } from '@pollium/readable-react/query/useQuery';

const done = (change: Promise<void>, message?: string): Promise<boolean> => change
    .then(() => {
        if(message !== undefined) notify.success(message);
        return true;
    })
    .catch((error: unknown) => {
        notify.failure(error, mailCopy);
        return false;
    });

export const useThreadActions = () => {
    const { view } = useMailbox();
    const folders = useQuery(mailRoutes.folders).data ?? [];
    const current = folders.find((folder) => folder.path === view.folder);
    const archive = findSpecial(folders, 'archive');
    const junk = findSpecial(folders, 'junk');
    const isTrash = current?.specialUse === 'trash';

    const moveTo = (uids: number[], target: MailFolder) => done(moveThread(view.folder, uids, target.path), `Movida a ${labelOf(target)}.`);

    return {
        folders,
        current,
        canArchive: archive !== undefined && canMoveTo(current, 'archive'),
        canSpam: junk !== undefined && canMoveTo(current, 'junk'),
        flag: (uids: number[], value: boolean) => done(setFlag(view.folder, uids, '\\Flagged', value)),
        markSeen: (uids: number[], value: boolean) => done(setFlag(view.folder, uids, '\\Seen', value)),
        archive: (uids: number[]) => archive === undefined ? Promise.resolve(false) : moveTo(uids, archive),
        spam: (uids: number[]) => junk === undefined ? Promise.resolve(false) : moveTo(uids, junk),
        remove: (uids: number[]) => done(removeThread(view.folder, uids), isTrash ? 'Eliminada.' : 'Movida a la papelera.'),
        moveTo
    };
};

export type ThreadActions = ReturnType<typeof useThreadActions>;
