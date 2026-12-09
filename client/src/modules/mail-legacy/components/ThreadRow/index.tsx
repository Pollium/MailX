import * as React from 'react';
import {
    Archive,
    MailOpen,
    Paperclip,
    ShieldAlert,
    Star,
    Trash2,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { MailAvatar } from '@/modules/mail-legacy/components/MailAvatar';
import { MessageTags } from '@/modules/mail-legacy/components/TagChip';
import { addressLabel } from '@/modules/mail-legacy/utils';
import { shortDate } from '@/shared/utils/format';
import type { MailTag, MessageThread } from '@/modules/mail-legacy/contracts/mail';

interface ThreadRowProps {
    thread: MessageThread;
    tagsByKeyword: Map<string, MailTag>;
    outgoing: boolean;
    isSelected: boolean;
    onSelect: () => void;
    onToggleFlag: () => void;
    onArchive: () => void;
    onDelete: () => void;
    onToggleSeen: () => void;
    onSpam: () => void;
    canArchive: boolean;
    canSpam: boolean;
}

export function ThreadRow({
    thread,
    tagsByKeyword,
    outgoing,
    isSelected,
    onSelect,
    onToggleFlag,
    onArchive,
    onDelete,
    onToggleSeen,
    onSpam,
    canArchive,
    canSpam,
}: ThreadRowProps) {
    const msg = thread.root;
    const count = thread.messageCount;
    const unread = thread.unreadCount > 0;

    const outgoingContacts = msg.to;
    const incomingContacts =
        thread.participants.length > 0 ? thread.participants : msg.from;
    const contacts = outgoing ? outgoingContacts : incomingContacts;
    const primary = contacts[0];
    const extraCount = contacts.length > 1 ? contacts.length - 1 : 0;
    const primaryLabel = outgoing
        ? primary
            ? `Para: ${addressLabel(primary)}`
            : 'Para: —'
        : addressLabel(primary);

    return (
        <li
            className={cn(
                'group/msg relative cursor-pointer transition-colors',
                isSelected
                    ? 'bg-muted-surface/70 ring-1 ring-inset ring-border'
                    : 'hover:bg-muted-surface/40',
            )}
            onClick={onSelect}
        >
            <div className='mail-row flex items-start gap-3 px-4 pr-10'>
                <MailAvatar address={primary} className='mt-0.5 size-8' />

                <div className='min-w-0 flex-1'>
                    <div className='flex items-baseline gap-2'>
                        <span
                            className={cn(
                                'min-w-0 flex-1 truncate text-sm',
                                unread
                                    ? 'font-semibold text-foreground'
                                    : 'font-medium text-foreground/80',
                            )}
                        >
                            {primaryLabel}
                            {extraCount > 0 && (
                                <span className='ml-1 font-normal text-muted-foreground'>
                                    +{extraCount}
                                </span>
                            )}
                        </span>
                        {msg.hasAttachments && (
                            <Paperclip className='h-3.5 w-3.5 shrink-0 text-muted-foreground' />
                        )}
                        <span
                            className={cn(
                                'shrink-0 text-xs tabular-nums',
                                unread
                                    ? 'font-medium text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        >
                            {shortDate(msg.date)}
                        </span>
                        {unread && (
                            <span
                                aria-label='No leído'
                                className='size-2 shrink-0 rounded-full bg-accent'
                            />
                        )}
                    </div>
                    <p
                        className={cn(
                            'mt-0.5 flex items-center gap-1.5 truncate text-sm',
                            unread ? 'font-medium text-foreground' : 'text-foreground/70',
                        )}
                    >
                        {count > 1 && (
                            <span
                                className='inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-muted-foreground/15 px-1 text-[10px] font-semibold tabular-nums text-muted-foreground'
                                aria-label={`${count} mensajes en la conversación`}
                            >
                                {count}
                            </span>
                        )}
                        <span className='truncate'>{msg.subject || '(sin asunto)'}</span>
                    </p>
                    {count > 1 ? (
                        <p className='mt-0.5 truncate text-xs text-muted-foreground'>
                            {count} mensajes en la conversación
                        </p>
                    ) : (
                        msg.preview && (
                            <p className='mt-0.5 truncate text-xs text-muted-foreground'>
                                {msg.preview}
                            </p>
                        )
                    )}
                    <MessageTags
                        keywords={msg.keywords}
                        tags={tagsByKeyword}
                        className='mt-1.5'
                    />
                </div>
            </div>

            <button
                type='button'
                aria-label={msg.flagged ? 'Quitar destacado' : 'Destacar'}
                onClick={(e) => {
                    e.stopPropagation();
                    onToggleFlag();
                }}
                className={cn(
                    'absolute bottom-2 right-3 flex size-6 items-center justify-center rounded-md transition-colors',
                    msg.flagged
                        ? 'text-yellow-500'
                        : 'text-muted-foreground/50 hover:text-foreground',
                )}
            >
                <Star className={cn('size-4', msg.flagged && 'fill-yellow-400')} />
            </button>

            <div className='absolute bottom-2 right-10 hidden items-center gap-1 rounded-md border border-border bg-background/95 p-0.5 shadow-sm backdrop-blur group-hover/msg:flex'>
                {canArchive && (
                    <QuickAction
                        label='Archivar'
                        onClick={(e) => {
                            e.stopPropagation();
                            onArchive();
                        }}
                    >
                        <Archive className='h-4 w-4' />
                    </QuickAction>
                )}
                {canSpam && (
                    <QuickAction
                        label='Marcar como spam'
                        onClick={(e) => {
                            e.stopPropagation();
                            onSpam();
                        }}
                    >
                        <ShieldAlert className='h-4 w-4' />
                    </QuickAction>
                )}
                <QuickAction
                    label={msg.seen ? 'Marcar no leído' : 'Marcar leído'}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleSeen();
                    }}
                >
                    <MailOpen className='h-4 w-4' />
                </QuickAction>
                <QuickAction
                    label='Eliminar'
                    destructive
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                >
                    <Trash2 className='h-4 w-4' />
                </QuickAction>
            </div>
        </li>
    );
}

function QuickAction({
    label,
    destructive,
    onClick,
    children,
}: {
    label: string;
    destructive?: boolean;
    onClick: (e: React.MouseEvent) => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type='button'
            title={label}
            aria-label={label}
            onClick={onClick}
            className={cn(
                'flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-surface',
                destructive ? 'hover:text-destructive' : 'hover:text-foreground',
            )}
        >
            {children}
        </button>
    );
}
