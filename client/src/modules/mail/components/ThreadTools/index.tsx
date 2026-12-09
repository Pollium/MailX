import Tool from '@/shared/components/ui/Tool';
import { MessageThread } from '@/modules/mail/contracts/mail';
import { ThreadActions } from '@/modules/mail/hooks/useThreadActions';
import { isFlagged, latestOf } from '@/modules/mail/utils/threads';
import { Archive, Mail, MailOpen, Star, Trash2 } from 'lucide-react';

interface ThreadToolsProps{
    thread: MessageThread;
    actions: ThreadActions;
}

const ThreadTools = ({ thread, actions }: ThreadToolsProps) => {
    const isRead = thread.unreadCount === 0;
    const isStarred = isFlagged(thread);

    return (
        <>
            {actions.canArchive ? <Tool icon={Archive} hint='Archivar · E' onPress={() => void actions.archive(thread.uids)} /> : null}
            <Tool icon={Trash2} hint='Eliminar · #' onPress={() => void actions.remove(thread.uids)} />
            <Tool icon={isRead ? Mail : MailOpen} hint={isRead ? 'Marcar como no leída' : 'Marcar como leída'} onPress={() => void actions.markSeen(thread.uids, !isRead)} />
            <Tool icon={Star} hint={isStarred ? 'Quitar destacado' : 'Destacar'} onPress={() => void actions.flag(isStarred ? thread.uids : [latestOf(thread).uid], !isStarred)} />
        </>
    );
};

export default ThreadTools;
