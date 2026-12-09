import { MailFolder, MessageFull } from '@/modules/mail/contracts/mail';
import { useMailbox } from '@/modules/mail/hooks/useMailbox';
import { useThreadActions } from '@/modules/mail/hooks/useThreadActions';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { setKeywords } from '@/modules/mail/services/threads';
import { useComposer } from '@/modules/mail/store/composer';
import { ReplyMode } from '@/modules/mail/utils/composer';
import { notify } from '@/shared/services/toast';

interface ReaderCommandsOptions{
    uids: number[];
    messages: MessageFull[];
    onLeave: () => void;
}

export const useReaderCommands = ({ uids, messages, onLeave }: ReaderCommandsOptions) => {
    const { view } = useMailbox();
    const actions = useThreadActions();
    const compose = useComposer((state) => state.open);
    const latest = messages.at(-1);
    const isStarred = messages.some((message) => message.flagged);
    const hasOthers = latest !== undefined && latest.to.length + latest.cc.length > 1;

    const leaveAfter = (change: Promise<boolean>) => void change.then((isDone) => {
        if(isDone) onLeave();
    });

    const reply = (mode: ReplyMode) => {
        if(latest !== undefined) compose({ mode, message: latest });
    };

    const commands = {
        archive: () => leaveAfter(actions.archive(uids)),
        spam: () => leaveAfter(actions.spam(uids)),
        remove: () => leaveAfter(actions.remove(uids)),
        moveTo: (folder: MailFolder) => leaveAfter(actions.moveTo(uids, folder)),
        star: () => void actions.flag(isStarred || latest === undefined ? uids : [latest.uid], !isStarred),
        unread: () => leaveAfter(actions.markSeen(uids, false)),
        tag: (keywords: string[]) => {
            if(latest !== undefined) setKeywords(view.folder, latest.uid, keywords).catch((error: unknown) => notify.failure(error, mailCopy));
        },
        reply: () => reply('reply'),
        replyAll: () => reply(hasOthers ? 'replyAll' : 'reply'),
        forward: () => reply('forward')
    };

    return {
        ...commands,
        latest,
        isStarred,
        hasOthers,
        canArchive: actions.canArchive,
        canSpam: actions.canSpam,
        targets: actions.folders.filter((folder) => folder.path !== view.folder),
        keys: {
            ...actions.canArchive ? { e: commands.archive } : {},
            ...actions.canSpam ? { '!': commands.spam } : {},
            '#': commands.remove,
            s: commands.star,
            u: commands.unread,
            r: commands.reply,
            a: commands.replyAll,
            f: commands.forward
        }
    };
};

export type ReaderCommands = ReturnType<typeof useReaderCommands>;
