import { toast } from 'sonner';
import type { MailFolder, MessageSummary } from '@/shared';

import { apiErrorMessage } from '@/lib/api';
import {
    useDeleteMessage,
    useMoveMessage,
    useSetFlag,
} from '@/features/mail/api';

type ActionTarget = Pick<MessageSummary, 'uid' | 'seen' | 'flagged'>;

interface UseMailActionsArgs {
    activeFolder: string;
    archiveFolder: MailFolder | undefined;
    junkFolder: MailFolder | undefined;
    selectedUid: number | null;
    setSelectedUid: (uid: number | null) => void;
}

export function useMailActions({
    activeFolder,
    archiveFolder,
    junkFolder,
    selectedUid,
    setSelectedUid,
}: UseMailActionsArgs) {
    const setFlag = useSetFlag();
    const moveMessage = useMoveMessage();
    const deleteMessage = useDeleteMessage();

    const withToast = async (fn: () => Promise<unknown>, ok: string) => {
        try {
            await fn();
            toast.success(ok);
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo completar.'));
        }
    };

    const toggleFlag = (msg: ActionTarget) =>
        withToast(
            () =>
                setFlag.mutateAsync({
                    folder: activeFolder,
                    uid: msg.uid,
                    flag: '\\Flagged',
                    value: !msg.flagged,
                }),
            msg.flagged ? 'Destacado quitado.' : 'Mensaje destacado.',
        );

    const toggleSeen = (msg: ActionTarget) =>
        withToast(
            () =>
                setFlag.mutateAsync({
                    folder: activeFolder,
                    uid: msg.uid,
                    flag: '\\Seen',
                    value: !msg.seen,
                }),
            msg.seen ? 'Marcado como no leído.' : 'Marcado como leído.',
        );

    const moveTo = async (msg: ActionTarget, toFolder: string, ok: string) => {
        await withToast(
            () =>
                moveMessage.mutateAsync({
                    uid: msg.uid,
                    fromFolder: activeFolder,
                    toFolder,
                }),
            ok,
        );
        if (selectedUid === msg.uid) setSelectedUid(null);
    };

    const archive = (msg: ActionTarget) =>
        archiveFolder
            ? moveTo(msg, archiveFolder.path, 'Mensaje archivado.')
            : undefined;

    const spam = (msg: ActionTarget) =>
        junkFolder ? moveTo(msg, junkFolder.path, 'Movido a spam.') : undefined;

    const remove = async (msg: ActionTarget) => {
        await withToast(
            () => deleteMessage.mutateAsync({ folder: activeFolder, uid: msg.uid }),
            'Mensaje movido a la papelera.',
        );
        if (selectedUid === msg.uid) setSelectedUid(null);
    };

    const actionPending =
        setFlag.isPending || moveMessage.isPending || deleteMessage.isPending;

    return {
        toggleFlag,
        toggleSeen,
        moveTo,
        archive,
        spam,
        remove,
        actionPending,
    };
}
