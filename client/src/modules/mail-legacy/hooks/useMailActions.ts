import { notify } from '@/shared/services/toast';
import { errorMessage } from '@/modules/mail-legacy/utils';
import {
    useDeleteMessage,
    useMoveMessage,
    useSetFlag,
} from '@/modules/mail-legacy/hooks/useMail';
import type { MailFolder, MessageSummary } from '@/modules/mail-legacy/contracts/mail';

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

    const withToast = async (fn: () => Promise<unknown>, ok: string): Promise<boolean> => {
        try {
            await fn();
            notify.success(ok);
            return true;
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo completar.'));
            return false;
        }
    };

    const toggleFlag = (msg: ActionTarget) =>
        withToast(
            () =>
                setFlag.send({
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
                setFlag.send({
                    folder: activeFolder,
                    uid: msg.uid,
                    flag: '\\Seen',
                    value: !msg.seen,
                }),
            msg.seen ? 'Marcado como no leído.' : 'Marcado como leído.',
        );

    // Si falla, el mensaje sigue donde estaba: el lector se queda abierto.
    const moveTo = async (msg: ActionTarget, toFolder: string, ok: string) => {
        const moved = await withToast(
            () =>
                moveMessage.send({
                    uid: msg.uid,
                    fromFolder: activeFolder,
                    toFolder,
                }),
            ok,
        );
        if (moved && selectedUid === msg.uid) setSelectedUid(null);
    };

    const archive = (msg: ActionTarget) =>
        archiveFolder
            ? moveTo(msg, archiveFolder.path, 'Mensaje archivado.')
            : undefined;

    const spam = (msg: ActionTarget) =>
        junkFolder ? moveTo(msg, junkFolder.path, 'Movido a spam.') : undefined;

    const remove = async (msg: ActionTarget) => {
        const removed = await withToast(
            () => deleteMessage.send({ folder: activeFolder, uid: msg.uid }),
            'Mensaje movido a la papelera.',
        );
        if (removed && selectedUid === msg.uid) setSelectedUid(null);
    };

    const actionPending =
        setFlag.loading || moveMessage.loading || deleteMessage.loading;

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
