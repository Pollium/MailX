import Face from '@/shared/components/ui/Face';
import { MailAddress, MailTag, MessageThread } from '@/modules/mail/contracts/mail';
import { nameOf } from '@/modules/mail/utils/address';
import { tagsOf } from '@/modules/mail/utils/tags';
import { isFlagged, keywordsOf, latestOf } from '@/modules/mail/utils/threads';
import { shortDate } from '@/shared/utils/format';
import { Paperclip, Star } from 'lucide-react';
import { ReactNode } from 'react';

interface ThreadRowProps{
    thread: MessageThread;
    tags: MailTag[];
    isOutgoing: boolean;
    onOpen: () => void;
    tools: ReactNode;
}

const MAX_NAMES = 3;

const peopleOf = (addresses: MailAddress[]): MailAddress[] =>
    addresses.filter((address, index) => addresses.findIndex((other) => other.address === address.address) === index);

const ThreadRow = ({ thread, tags, isOutgoing, onOpen, tools }: ThreadRowProps) => {
    const people = peopleOf(isOutgoing ? thread.root.to : thread.participants);
    const names = people.slice(0, MAX_NAMES).map(nameOf).join(', ') || '—';
    const who = isOutgoing ? `Para: ${names}` : names;
    const isUnread = thread.unreadCount > 0;
    const preview = latestOf(thread).preview;
    const marks = tagsOf(keywordsOf(thread), tags);

    return (
        <div className='group relative flex items-center gap-3 border-b border-line/60 px-3 py-2 transition-colors hover:bg-hover has-[:focus-visible]:bg-hover sm:h-(--row-height) sm:px-4 sm:py-0'>
            <button type='button' data-thread-row={thread.root.uid} onClick={onOpen} aria-label={`${who}: ${thread.subject}`} className='absolute inset-0 outline-none' />
            <span aria-hidden='true' className={`size-1.5 shrink-0 rounded-full ${isUnread ? 'bg-indigo-500' : ''}`} />
            <Face name={nameOf(people[0])} />
            <span className='pointer-events-none flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3'>
                <span className={`flex min-w-0 items-center gap-1.5 text-sm sm:w-48 sm:shrink-0 ${isUnread ? 'font-medium text-foreground' : 'text-foreground/80'}`}>
                    <span className='truncate'>{who}</span>
                    {thread.messageCount > 1 ? <span className='text-xs font-normal tabular-nums text-faint'>{thread.messageCount}</span> : null}
                </span>
                <span className='min-w-0 truncate text-sm'>
                    <span className={isUnread ? 'font-medium text-foreground' : 'text-foreground/80'}>{thread.subject || '(sin asunto)'}</span>
                    {preview === null || preview === '' ? null : <span className='text-muted'> — {preview}</span>}
                </span>
            </span>
            <span className='pointer-events-none flex shrink-0 items-center gap-2 text-muted sm:group-hover:invisible sm:group-has-[:focus-visible]:invisible'>
                {marks.map((tag) => <span key={tag.keyword} title={tag.name} className='size-2 rounded-full' style={{ backgroundColor: tag.color }} />)}
                {thread.messages.some((message) => message.hasAttachments) ? <Paperclip className='size-3.5' aria-label='Con adjuntos' /> : null}
                {isFlagged(thread) ? <Star className='size-3.5 fill-amber-400 text-amber-400' aria-label='Destacada' /> : null}
                <time dateTime={thread.latestDate ?? undefined} className='min-w-12 text-end text-xs tabular-nums'>{shortDate(thread.latestDate)}</time>
            </span>
            <span className='absolute inset-y-0 end-2 hidden items-center gap-0.5 sm:end-3 sm:group-hover:flex sm:group-has-[:focus-visible]:flex'>{tools}</span>
        </div>
    );
};

export default ThreadRow;
