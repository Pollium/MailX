import * as React from 'react';
import { Button, Separator, Skeleton } from '@heroui/react';
import { ChevronDown, Reply } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { attachmentUrl } from '@/modules/mail-legacy/api/api';
import { AttachmentCard } from '@/modules/mail-legacy/components/AttachmentCard';
import { MailAvatar } from '@/modules/mail-legacy/components/MailAvatar';
import { MessageActionBar } from '@/modules/mail-legacy/components/MessageActionBar';
import { MessageBody } from '@/modules/mail-legacy/components/MessageBody';
import {
    MessageMeta,
    MessageTagChips,
} from '@/modules/mail-legacy/components/MessageMeta';
import { QuickReply } from '@/modules/mail-legacy/components/QuickReply';
import { addressLabel } from '@/modules/mail-legacy/utils';
import { shortDate } from '@/shared/utils/format';
import type {
    MailFolder,
    MailTag,
    MessageFull,
} from '@/modules/mail-legacy/contracts/mail';

interface MessageReaderProps {
    folder: string;
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    messages: MessageFull[];
    tags: MailTag[];
    folders: MailFolder[];
    canArchive: boolean;
    canSpam: boolean;
    onReply: () => void;
    onReplyAll: () => void;
    onForward: () => void;
    onArchive: () => void;
    onSpam: () => void;
    onDelete: () => void;
    onMove: (toFolder: string) => void;
    onToggleFlag: () => void;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
    hasPrev: boolean;
    hasNext: boolean;
    onMarkUnread: () => void;
    onMailto: (href: string) => void;
    actionPending: boolean;
}

export function MessageReader({
    folder,
    isLoading,
    isError,
    error,
    messages,
    tags,
    folders,
    onReply,
    onReplyAll,
    onForward,
    onArchive,
    onSpam,
    onDelete,
    onMove,
    onToggleFlag,
    onMarkUnread,
    onMailto,
    onClose,
    onPrev,
    onNext,
    hasPrev,
    hasNext,
    canArchive,
    canSpam,
    actionPending,
}: MessageReaderProps) {
    if (isLoading && messages.length === 0) {
        return <ReaderSkeleton />;
    }

    if ((isError || messages.length === 0) && !isLoading) {
        return (
            <div className='flex flex-1 items-center justify-center p-6'>
                <div className='max-w-sm rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive'>
                    {errorMessage(error, 'No se pudo cargar el mensaje.')}
                </div>
            </div>
        );
    }

    const latest = messages[messages.length - 1]!;
    const earlier = messages.slice(0, -1);

    return (
        <div className='m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-background'>
            <MessageActionBar
                folder={folder}
                message={latest}
                tags={tags}
                folders={folders}
                canArchive={canArchive}
                canSpam={canSpam}
                onReplyAll={onReplyAll}
                onForward={onForward}
                onArchive={onArchive}
                onSpam={onSpam}
                onDelete={onDelete}
                onMove={onMove}
                onToggleFlag={onToggleFlag}
                onMarkUnread={onMarkUnread}
                onClose={onClose}
                onPrev={onPrev}
                onNext={onNext}
                count={messages.length}
                hasPrev={hasPrev}
                hasNext={hasNext}
                actionPending={actionPending}
            />

            <div className='min-h-0 flex-1 overflow-y-auto scrollbar-thin'>
                <div className='px-6 py-5'>
                    <div className='flex items-start gap-3'>
                        <h1 className='flex-1 text-xl font-semibold leading-snug tracking-tight text-foreground'>
                            {latest.subject || '(sin asunto)'}
                        </h1>
                    </div>

                    <MessageTagChips keywords={latest.keywords} tags={tags} />
                    {messages.length > 1 && (
                        <p className='mt-2 text-xs text-muted-foreground'>
                            {messages.length} mensajes en la conversación
                        </p>
                    )}
                </div>

                {earlier.map((m) => (
                    <CollapsedMessage
                        key={m.uid}
                        folder={folder}
                        message={m}
                        tags={tags}
                        onMailto={onMailto}
                    />
                ))}

                <Separator />

                <div className='px-6 pt-4'>
                    <MessageMeta
                        message={latest}
                        actions={
                            <Button
                                variant='ghost'
                                size='sm'
                                isIconOnly
                                className='size-8'
                                onPress={onReply}
                                aria-label='Responder'
                            >
                                <Reply className='size-4' />
                            </Button>
                        }
                    />
                </div>
                {/* key: iframe nuevo por mensaje. Reutilizarlo heredaba la altura del
                    anterior, y con plantillas body{height:100%} nunca encogía. */}
                <MessageBody
                    key={latest.uid}
                    html={latest.html}
                    text={latest.text}
                    onMailto={onMailto}
                />

                {latest.attachments.length > 0 && (
                    <div className='border-t px-6 py-4'>
                        <p className='mb-3 text-xs font-medium text-muted-foreground'>
                            {latest.attachments.length}{' '}
                            {latest.attachments.length === 1 ? 'adjunto' : 'adjuntos'}
                        </p>
                        <div className='flex flex-wrap gap-2'>
                            {latest.attachments.map((att) => (
                                <AttachmentCard
                                    key={att.partId}
                                    attachment={att}
                                    href={attachmentUrl(folder, latest.uid, att.partId)}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* key: el borrador es de este mensaje; sin él, lo escrito seguía ahí al
                cambiar de conversación y se enviaba como respuesta a la nueva. */}
            <QuickReply key={latest.uid} message={latest} onExpand={onReply} />
        </div>
    );
}

function CollapsedMessage({
    folder,
    message,
    tags,
    onMailto,
}: {
    folder: string;
    message: MessageFull;
    tags: MailTag[];
    onMailto: (href: string) => void;
}) {
    const [open, setOpen] = React.useState(false);
    const sender = message.from[0];
    const previewText =
        (message.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 140) ||
        '(sin contenido)';

    return (
        <div className='border-b'>
            <button
                type='button'
                onClick={() => setOpen((o) => !o)}
                className='flex w-full items-center gap-3 px-6 py-3 text-left transition-colors hover:bg-accent-surface/40'
                aria-expanded={open}
            >
                <MailAvatar address={sender} className='h-8 w-8 shrink-0' />
                <div className='min-w-0 flex-1'>
                    <div className='flex items-baseline gap-2'>
                        <span className='truncate text-sm font-medium text-foreground'>
                            {addressLabel(sender)}
                        </span>
                        <span className='shrink-0 text-xs tabular-nums text-muted-foreground'>
                            {shortDate(message.date)}
                        </span>
                    </div>
                    {!open && (
                        <p className='truncate text-xs text-muted-foreground'>
                            {previewText}
                        </p>
                    )}
                </div>
                <ChevronDown
                    className={cn(
                        'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                        open && 'rotate-180',
                    )}
                />
            </button>

            {open && (
                <div className='bg-card/30'>
                    <div className='px-6 pt-3'>
                        <MessageMeta message={message} />
                        <MessageTagChips keywords={message.keywords} tags={tags} />
                    </div>
                    <MessageBody
                        html={message.html}
                        text={message.text}
                        onMailto={onMailto}
                    />
                    {message.attachments.length > 0 && (
                        <div className='px-6 py-3'>
                            <p className='mb-2 text-xs font-medium text-muted-foreground'>
                                {message.attachments.length}{' '}
                                {message.attachments.length === 1 ? 'adjunto' : 'adjuntos'}
                            </p>
                            <div className='flex flex-wrap gap-2'>
                                {message.attachments.map((att) => (
                                    <AttachmentCard
                                        key={att.partId}
                                        attachment={att}
                                        href={attachmentUrl(folder, message.uid, att.partId)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function ReaderSkeleton() {
    return (
        <div className='m-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-background'>
            <div className='flex items-center gap-2 border-b px-4 py-2'>
                <Skeleton className='h-8 w-28 rounded-md' />
                <Skeleton className='h-8 w-8 rounded-md' />
                <Skeleton className='h-8 w-8 rounded-md' />
            </div>
            <div className='px-6 py-5'>
                <Skeleton className='h-6 w-2/3' />
                <div className='mt-4 flex items-start gap-3'>
                    <Skeleton className='h-10 w-10 rounded-full' />
                    <div className='flex-1 space-y-2'>
                        <Skeleton className='h-4 w-40' />
                        <Skeleton className='h-3 w-56' />
                    </div>
                </div>
            </div>
            <Separator />
            <div className='space-y-3 px-6 py-5'>
                <Skeleton className='h-3.5 w-full' />
                <Skeleton className='h-3.5 w-11/12' />
                <Skeleton className='h-3.5 w-4/5' />
                <Skeleton className='h-3.5 w-3/4' />
            </div>
        </div>
    );
}
