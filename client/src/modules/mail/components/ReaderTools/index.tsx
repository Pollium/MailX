import RowMenu from '@/shared/components/ui/RowMenu';
import Tool from '@/shared/components/ui/Tool';
import MoveMenu from '@/modules/mail/components/MoveMenu';
import TagMenu from '@/modules/mail/components/TagMenu';
import { MailTag } from '@/modules/mail/contracts/mail';
import { ReaderCommands } from '@/modules/mail/hooks/useReaderCommands';
import { Archive, Forward, Mail, ReplyAll, ShieldAlert, Star, Trash2 } from 'lucide-react';

interface ReaderToolsProps{
    commands: ReaderCommands;
    tags: MailTag[];
}

const ReaderTools = ({ commands, tags }: ReaderToolsProps) => {
    const more = [
        ...commands.hasOthers ? [{ id: 'replyAll', label: 'Responder a todos', icon: ReplyAll }] : [],
        { id: 'forward', label: 'Reenviar', icon: Forward },
        { id: 'unread', label: 'Marcar como no leída', icon: Mail }
    ];

    return (
        <>
            {commands.canArchive ? <Tool icon={Archive} hint='Archivar · E' onPress={commands.archive} /> : null}
            {commands.canSpam ? <Tool icon={ShieldAlert} hint='Es spam · !' onPress={commands.spam} /> : null}
            <Tool icon={Trash2} hint='Eliminar · #' onPress={commands.remove} />
            <Tool icon={Star} hint={commands.isStarred ? 'Quitar destacado · S' : 'Destacar · S'} iconClassName={commands.isStarred ? 'fill-amber-400 text-amber-400' : ''} onPress={commands.star} />
            {commands.targets.length === 0 ? null : <MoveMenu folders={commands.targets} onMove={commands.moveTo} />}
            {commands.latest === undefined ? null : <TagMenu tags={tags} keywords={commands.latest.keywords} onChange={commands.tag} />}
            <RowMenu label='Más acciones' actions={more} onAction={(id) => {
                if(id === 'replyAll') commands.replyAll();
                if(id === 'forward') commands.forward();
                if(id === 'unread') commands.unread();
            }} />
        </>
    );
};

export default ReaderTools;
