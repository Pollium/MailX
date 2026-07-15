import * as React from 'react';
import {
    Archive,
    MailOpen,
    Paperclip,
    ShieldAlert,
    Star,
    Trash2,
} from 'lucide-react';
import type { MailTag, MessageThread } from '@/shared';

import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { MailAvatar } from '@/features/mail/MailAvatar';
import { MessageTags } from '@/features/mail/TagChip';
import { addressLabel, formatListDate } from '@/features/mail/utils';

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
                    ? 'bg-accent'
                    : unread
                        ? 'bg-background hover:bg-accent/50'
                        : 'bg-muted/30 hover:bg-accent/50',
            )}
            onClick={onSelect}
        >
            {isSelected && (
                <span className="absolute inset-y-0 left-0 w-0.5 bg-primary" />
            )}
            {unread && !isSelected && (
                <span className="absolute left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-primary" />
            )}
            <div className="mail-row flex items-start gap-3 px-4">
                <button
                    type="button"
                    aria-label={msg.flagged ? 'Quitar destacado' : 'Destacar'}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleFlag();
                    }}
                    className="mt-0.5 shrink-0 text-muted-foreground/60 transition-colors hover:text-yellow-500"
                >
                    <Star
                        className={cn(
                            'h-4 w-4',
                            msg.flagged && 'fill-yellow-400 text-yellow-500',
                        )}
                    />
                </button>

                <MailAvatar address={primary} className="mt-0.5 h-8 w-8" />

                <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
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
                                <span className="ml-1 font-normal text-muted-foreground">
                                    +{extraCount}
                                </span>
                            )}
                        </span>
                        {msg.hasAttachments && (
                            <Paperclip className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        )}
                        <span
                            className={cn(
                                'shrink-0 text-xs tabular-nums',
                                unread
                                    ? 'font-medium text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        >
                            {formatListDate(msg.date)}
                        </span>
                    </div>
                    <p
                        className={cn(
                            'mt-0.5 flex items-center gap-1.5 truncate text-sm',
                            unread ? 'font-medium text-foreground' : 'text-foreground/70',
                        )}
                    >
                        {count > 1 && (
                            <span
                                className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-muted-foreground/15 px-1 text-[10px] font-semibold tabular-nums text-muted-foreground"
                                aria-label={`${count} mensajes en la conversación`}
                            >
                                {count}
                            </span>
                        )}
                        <span className="truncate">{msg.subject || '(sin asunto)'}</span>
                    </p>
                    {count > 1 ? (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {count} mensajes en la conversación
                        </p>
                    ) : (
                        msg.preview && (
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {msg.preview}
                            </p>
                        )
                    )}
                    <MessageTags
                        keywords={msg.keywords}
                        tags={tagsByKeyword}
                        className="mt-1.5"
                    />
                </div>
            </div>

            <div className="absolute bottom-2 right-3 hidden items-center gap-1 rounded-md border bg-background/95 p-0.5 shadow-sm backdrop-blur group-hover/msg:flex">
                {canArchive && (
                    <QuickAction
                        label="Archivar"
                        onClick={(e) => {
                            e.stopPropagation();
                            onArchive();
                        }}
                    >
                        <Archive className="h-4 w-4" />
                    </QuickAction>
                )}
                {canSpam && (
                    <QuickAction
                        label="Marcar como spam"
                        onClick={(e) => {
                            e.stopPropagation();
                            onSpam();
                        }}
                    >
                        <ShieldAlert className="h-4 w-4" />
                    </QuickAction>
                )}
                <QuickAction
                    label={msg.seen ? 'Marcar no leído' : 'Marcar leído'}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleSeen();
                    }}
                >
                    <MailOpen className="h-4 w-4" />
                </QuickAction>
                <QuickAction
                    label="Eliminar"
                    destructive
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                >
                    <Trash2 className="h-4 w-4" />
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
        <Tooltip label={label} side="top">
            <button
                type="button"
                aria-label={label}
                onClick={onClick}
                className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent',
                    destructive ? 'hover:text-destructive' : 'hover:text-foreground',
                )}
            >
                {children}
            </button>
        </Tooltip>
    );
}
