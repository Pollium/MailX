import Face from '@/shared/components/ui/Face';
import Tool from '@/shared/components/ui/Tool';
import AttachmentChip from '@/modules/mail/components/AttachmentChip';
import MessageBody from '@/modules/mail/components/MessageBody';
import { useAuthStore } from '@/modules/auth/store/auth';
import { MessageFull } from '@/modules/mail/contracts/mail';
import { listOf, nameOf, recipientsOf } from '@/modules/mail/utils/address';
import { ReplyMode } from '@/modules/mail/utils/composer';
import { formatBytes, fullDate, shortDate, timeAgo } from '@/shared/utils/format';
import { Forward, Paperclip, Reply, ReplyAll } from 'lucide-react';

interface MessageCardProps{
    message: MessageFull;
    folder: string;
    isOpen: boolean;
    onToggle: () => void;
    onCompose: (mode: ReplyMode) => void;
    onMailto: (href: string) => void;
}

const SNIPPET = 160;

const detailsOf = (message: MessageFull): string => [
    `De: ${listOf(message.from)}`,
    `Para: ${listOf(message.to)}`,
    ...message.cc.length > 0 ? [`Cc: ${listOf(message.cc)}`] : []
].join('\n');

const MessageCard = ({ message, folder, isOpen, onToggle, onCompose, onMailto }: MessageCardProps) => {
    const self = useAuthStore((state) => state.user?.email ?? '');
    const sender = message.from[0];
    const name = nameOf(sender);
    const ago = timeAgo(message.date);
    const files = message.attachments;
    const hasOthers = message.to.length + message.cc.length > 1;

    if(!isOpen){
        return (
            <button type='button' onClick={onToggle} className='flex h-12 w-full items-center gap-3 rounded-xl border border-line bg-panel px-4 text-start transition-colors hover:bg-hover'>
                <Face name={name} size={24} />
                <span className='min-w-0 truncate text-sm font-medium @lg:w-40 @lg:shrink-0'>{name}</span>
                <span className='hidden min-w-0 flex-1 truncate text-sm text-muted @sm:block'>{message.text?.slice(0, SNIPPET) ?? ''}</span>
                <span className='ms-auto flex shrink-0 items-center gap-3'>
                    {files.length === 0 ? null : <Paperclip className='size-3.5 text-faint' aria-hidden='true' />}
                    <time dateTime={message.date ?? undefined} title={fullDate(message.date)} className='text-xs tabular-nums text-muted'>{shortDate(message.date)}</time>
                </span>
            </button>
        );
    }

    return (
        <section aria-label={`Mensaje de ${name}`} className='overflow-hidden rounded-xl border border-line bg-panel shadow-xs'>
            <header className='flex items-start gap-3 px-4 pb-3 pt-4 sm:px-5'>
                <Face name={name} size={36} />
                <button type='button' onClick={onToggle} title={detailsOf(message)} className='flex min-w-0 flex-1 flex-col gap-0.5 pt-px text-start'>
                    <span className='flex min-w-0 items-baseline gap-2'>
                        <span className='truncate text-sm font-semibold'>{name}</span>
                        {sender?.name ? <span className='hidden truncate text-xs text-muted @lg:inline'>{sender.address}</span> : null}
                    </span>
                    <span className='truncate text-xs text-muted'>para {recipientsOf(message, self)}</span>
                </button>
                <span className='-me-1.5 flex shrink-0 items-center gap-0.5'>
                    <time dateTime={message.date ?? undefined} title={fullDate(message.date)} className='me-1.5 text-xs tabular-nums text-muted'>
                        {shortDate(message.date)}
                        {ago === '' ? null : <span className='hidden text-faint @xl:inline'> · {ago}</span>}
                    </time>
                    <Tool icon={Reply} hint='Responder' onPress={() => onCompose('reply')} />
                    {hasOthers ? <Tool icon={ReplyAll} hint='Responder a todos' onPress={() => onCompose('replyAll')} /> : null}
                    <Tool icon={Forward} hint='Reenviar' onPress={() => onCompose('forward')} />
                </span>
            </header>
            <MessageBody html={message.html} text={message.text} onMailto={onMailto} />
            {files.length === 0 ? null : (
                <footer className='flex flex-col gap-2.5 border-t border-line px-4 py-4 sm:px-5'>
                    <span className='text-xs text-muted'>
                        {files.length === 1 ? '1 adjunto' : `${files.length} adjuntos`} · {formatBytes(files.reduce((total, file) => total + file.size, 0))}
                    </span>
                    <div className='grid gap-2 @lg:grid-cols-2'>
                        {files.map((attachment) => <AttachmentChip key={attachment.partId} attachment={attachment} folder={folder} uid={message.uid} />)}
                    </div>
                </footer>
            )}
        </section>
    );
};

export default MessageCard;
