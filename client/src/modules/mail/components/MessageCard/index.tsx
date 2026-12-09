import Face from '@/shared/components/ui/Face';
import Tool from '@/shared/components/ui/Tool';
import AttachmentChip from '@/modules/mail/components/AttachmentChip';
import MessageBody from '@/modules/mail/components/MessageBody';
import { MessageFull } from '@/modules/mail/contracts/mail';
import { listOf, nameOf } from '@/modules/mail/utils/address';
import { fullDate, shortDate } from '@/shared/utils/format';
import { Reply } from 'lucide-react';

interface MessageCardProps{
    message: MessageFull;
    folder: string;
    isOpen: boolean;
    onToggle: () => void;
    onReply: () => void;
    onMailto: (href: string) => void;
}

const SNIPPET = 160;

const MessageCard = ({ message, folder, isOpen, onToggle, onReply, onMailto }: MessageCardProps) => {
    const sender = message.from[0];
    const date = <time dateTime={message.date ?? undefined} title={fullDate(message.date)} className='shrink-0 text-xs tabular-nums text-muted'>{shortDate(message.date)}</time>;

    if(!isOpen){
        return (
            <button type='button' onClick={onToggle} className='flex h-11 w-full items-center gap-3 rounded-lg border border-line px-3 text-start transition-colors hover:bg-hover'>
                <Face name={nameOf(sender)} size={22} />
                <span className='w-36 shrink-0 truncate text-sm font-medium'>{nameOf(sender)}</span>
                <span className='min-w-0 flex-1 truncate text-sm text-muted'>{message.text?.slice(0, SNIPPET) ?? ''}</span>
                {date}
            </button>
        );
    }

    return (
        <section className='overflow-hidden rounded-lg border border-line bg-panel'>
            <header className='flex items-start gap-3 px-4 py-3'>
                <Face name={nameOf(sender)} size={28} />
                <button type='button' onClick={onToggle} className='flex min-w-0 flex-1 flex-col text-start'>
                    <span className='flex min-w-0 items-baseline gap-2'>
                        <span className='truncate text-sm font-medium'>{nameOf(sender)}</span>
                        {sender?.name ? <span className='truncate text-xs text-muted'>{sender.address}</span> : null}
                    </span>
                    <span className='truncate text-xs text-muted'>
                        Para {listOf(message.to)}{message.cc.length > 0 ? ` · Cc ${listOf(message.cc)}` : ''}
                    </span>
                </button>
                {date}
                <span className='-me-1.5 -mt-1'>
                    <Tool icon={Reply} hint='Responder · R' onPress={onReply} />
                </span>
            </header>
            <MessageBody html={message.html} text={message.text} onMailto={onMailto} />
            {message.attachments.length === 0 ? null : (
                <footer className='flex flex-wrap gap-2 border-t border-line px-4 py-3'>
                    {message.attachments.map((attachment) => <AttachmentChip key={attachment.partId} attachment={attachment} folder={folder} uid={message.uid} />)}
                </footer>
            )}
        </section>
    );
};

export default MessageCard;
