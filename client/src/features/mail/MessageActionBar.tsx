import { useState } from 'react';
import {
    Archive,
    FolderInput,
    Forward,
    MailOpen,
    MoreHorizontal,
    Reply,
    ReplyAll,
    ShieldAlert,
    Star,
    Tag,
    Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { MailFolder, MailTag, MessageFull } from '@/shared';

import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useSetMessageTags } from '@/features/mail/api';

interface MessageActionBarProps {
    folder: string;
    message: MessageFull;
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
    onMarkUnread: () => void;
    actionPending: boolean;
}

export function MessageActionBar({
    folder,
    message,
    tags,
    folders,
    canArchive,
    canSpam,
    onReply,
    onReplyAll,
    onForward,
    onArchive,
    onSpam,
    onDelete,
    onMove,
    onToggleFlag,
    onMarkUnread,
    actionPending,
}: MessageActionBarProps) {
    const hasReplyAll = message.to.length + message.cc.length > 1;
    const moveTargets = folders.filter((f) => f.path !== folder);

    return (
        <div className="flex items-center gap-1 border-b px-3 py-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={onReply}>
                <Reply className="h-4 w-4" />
                Responder
            </Button>
            {hasReplyAll && (
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                    onClick={onReplyAll}
                >
                    <ReplyAll className="h-4 w-4" />
                    <span className="hidden lg:inline">A todos</span>
                </Button>
            )}
            <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={onForward}
            >
                <Forward className="h-4 w-4" />
                <span className="hidden lg:inline">Reenviar</span>
            </Button>

            <Separator orientation="vertical" className="mx-1 h-5" />

            {canArchive && (
                <Tooltip label="Archivar" side="bottom">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={onArchive}
                        disabled={actionPending}
                        aria-label="Archivar"
                    >
                        <Archive className="h-4 w-4" />
                    </Button>
                </Tooltip>
            )}
            <Tooltip label="Eliminar" side="bottom">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:text-destructive"
                    onClick={onDelete}
                    disabled={actionPending}
                    aria-label="Eliminar"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </Tooltip>

            {}
            {canSpam && (
                <Tooltip label="Marcar como spam" side="bottom">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={onSpam}
                        disabled={actionPending}
                        aria-label="Marcar como spam"
                    >
                        <ShieldAlert className="h-4 w-4" />
                    </Button>
                </Tooltip>
            )}

            {moveTargets.length > 0 && (
                <DropdownMenu>
                    <Tooltip label="Mover a" side="bottom">
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={actionPending}
                                aria-label="Mover a"
                            >
                                <FolderInput className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto">
                        <DropdownMenuLabel>Mover a</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {moveTargets.map((f) => (
                            <DropdownMenuItem
                                key={f.path}
                                onSelect={() => onMove(f.path)}
                            >
                                {f.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}

            <TagPopover folder={folder} message={message} tags={tags} />

            <div className="ml-auto flex items-center gap-1">
                <Tooltip
                    label={message.flagged ? 'Quitar destacado' : 'Destacar'}
                    side="bottom"
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={onToggleFlag}
                        disabled={actionPending}
                        aria-label="Destacar"
                    >
                        <Star
                            className={cn(
                                'h-4 w-4',
                                message.flagged && 'fill-yellow-400 text-yellow-500',
                            )}
                        />
                    </Button>
                </Tooltip>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            aria-label="Más acciones"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={onMarkUnread} disabled={actionPending}>
                            <MailOpen className="h-4 w-4" />
                            Marcar como no leído
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}

function TagPopover({
    folder,
    message,
    tags,
}: {
    folder: string;
    message: MessageFull;
    tags: MailTag[];
}) {
    const setTags = useSetMessageTags();
    const [open, setOpen] = useState(false);

    const toggle = async (keyword: string) => {
        const has = message.keywords.includes(keyword);
        const next = has
            ? message.keywords.filter((k) => k !== keyword)
            : [...message.keywords, keyword];
        try {
            await setTags.mutateAsync({ uid: message.uid, folder, keywords: next });
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo etiquetar.'));
        }
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <Tooltip label="Etiquetas" side="bottom">
                <PopoverTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label="Etiquetas"
                    >
                        <Tag className="h-4 w-4" />
                    </Button>
                </PopoverTrigger>
            </Tooltip>
            <PopoverContent side="bottom" align="start" className="w-56 p-1.5">
                <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Etiquetas
                </p>
                {tags.length === 0 ? (
                    <p className="px-2 py-2 text-sm text-muted-foreground">
                        No hay etiquetas. Créalas en la barra lateral.
                    </p>
                ) : (
                    <ul className="max-h-64 space-y-0.5 overflow-y-auto">
                        {tags.map((tag) => {
                            const checked = message.keywords.includes(tag.keyword);
                            return (
                                <li key={tag.keyword}>
                                    <button
                                        type="button"
                                        onClick={() => void toggle(tag.keyword)}
                                        disabled={setTags.isPending}
                                        className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent disabled:opacity-60"
                                    >
                                        <span
                                            className={cn(
                                                'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                                                checked ? 'border-transparent' : 'border-input',
                                            )}
                                            style={checked ? { backgroundColor: tag.color } : undefined}
                                        >
                                            {checked && (
                                                <svg
                                                    viewBox="0 0 16 16"
                                                    className="h-3 w-3 text-white"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={2.5}
                                                >
                                                    <path d="M3 8.5l3.5 3.5L13 5" />
                                                </svg>
                                            )}
                                        </span>
                                        <span
                                            className="h-2 w-2 shrink-0 rounded-full"
                                            style={{ backgroundColor: tag.color }}
                                        />
                                        <span className="min-w-0 flex-1 truncate">{tag.name}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </PopoverContent>
        </Popover>
    );
}
