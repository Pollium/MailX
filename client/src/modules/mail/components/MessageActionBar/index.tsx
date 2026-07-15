import { useState } from 'react';
import { Button, Dropdown, Popover, Separator, Tooltip } from '@heroui/react';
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
import type { Key } from 'react';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/services/toast';
import { errorMessage } from '@/modules/mail/utils';
import { useSetMessageTags } from '@/modules/mail/hooks/useMail';
import type {
    MailFolder,
    MailTag,
    MessageFull,
} from '@/modules/mail/contracts/mail';

const GHOST_ICON =
    'inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50';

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
        <div className='flex items-center gap-1 border-b px-3 py-2'>
            <Button variant='outline' size='sm' className='gap-2' onPress={onReply}>
                <Reply className='h-4 w-4' />
                Responder
            </Button>
            {hasReplyAll && (
                <Button variant='ghost' size='sm' className='gap-2' onPress={onReplyAll}>
                    <ReplyAll className='h-4 w-4' />
                    <span className='hidden lg:inline'>A todos</span>
                </Button>
            )}
            <Button variant='ghost' size='sm' className='gap-2' onPress={onForward}>
                <Forward className='h-4 w-4' />
                <span className='hidden lg:inline'>Reenviar</span>
            </Button>

            <Separator orientation='vertical' className='mx-1 h-5' />

            {canArchive && (
                <Tooltip delay={0} closeDelay={0}>
                    <Button
                        variant='ghost'
                        size='sm'
                        isIconOnly
                        className='h-8 w-8'
                        onPress={onArchive}
                        isDisabled={actionPending}
                        aria-label='Archivar'
                    >
                        <Archive className='h-4 w-4' />
                    </Button>
                    <Tooltip.Content placement='bottom'>Archivar</Tooltip.Content>
                </Tooltip>
            )}
            <Tooltip delay={0} closeDelay={0}>
                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='h-8 w-8 hover:text-destructive'
                    onPress={onDelete}
                    isDisabled={actionPending}
                    aria-label='Eliminar'
                >
                    <Trash2 className='h-4 w-4' />
                </Button>
                <Tooltip.Content placement='bottom'>Eliminar</Tooltip.Content>
            </Tooltip>

            {canSpam && (
                <Tooltip delay={0} closeDelay={0}>
                    <Button
                        variant='ghost'
                        size='sm'
                        isIconOnly
                        className='h-8 w-8'
                        onPress={onSpam}
                        isDisabled={actionPending}
                        aria-label='Marcar como spam'
                    >
                        <ShieldAlert className='h-4 w-4' />
                    </Button>
                    <Tooltip.Content placement='bottom'>Marcar como spam</Tooltip.Content>
                </Tooltip>
            )}

            {moveTargets.length > 0 && (
                <Dropdown>
                    <Dropdown.Trigger
                        className={GHOST_ICON}
                        isDisabled={actionPending}
                        aria-label='Mover a'
                    >
                        <FolderInput className='h-4 w-4' />
                    </Dropdown.Trigger>
                    <Dropdown.Popover
                        placement='bottom start'
                        className='max-h-72 w-56 overflow-y-auto p-1'
                    >
                        <Dropdown.Menu
                            aria-label='Mover a'
                            onAction={(key: Key) => onMove(String(key))}
                        >
                            {moveTargets.map((f) => (
                                <Dropdown.Item
                                    key={f.path}
                                    id={f.path}
                                    className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm'
                                >
                                    {f.name}
                                </Dropdown.Item>
                            ))}
                        </Dropdown.Menu>
                    </Dropdown.Popover>
                </Dropdown>
            )}

            <TagPopover folder={folder} message={message} tags={tags} />

            <div className='ml-auto flex items-center gap-1'>
                <Tooltip delay={0} closeDelay={0}>
                    <Button
                        variant='ghost'
                        size='sm'
                        isIconOnly
                        className='h-8 w-8'
                        onPress={onToggleFlag}
                        isDisabled={actionPending}
                        aria-label='Destacar'
                    >
                        <Star
                            className={cn(
                                'h-4 w-4',
                                message.flagged && 'fill-yellow-400 text-yellow-500',
                            )}
                        />
                    </Button>
                    <Tooltip.Content placement='bottom'>
                        {message.flagged ? 'Quitar destacado' : 'Destacar'}
                    </Tooltip.Content>
                </Tooltip>

                <Dropdown>
                    <Dropdown.Trigger className={GHOST_ICON} aria-label='Más acciones'>
                        <MoreHorizontal className='h-4 w-4' />
                    </Dropdown.Trigger>
                    <Dropdown.Popover placement='bottom end' className='w-56 p-1'>
                        <Dropdown.Menu
                            aria-label='Más acciones'
                            onAction={() => onMarkUnread()}
                        >
                            <Dropdown.Item
                                id='unread'
                                isDisabled={actionPending}
                                className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm'
                            >
                                <MailOpen className='h-4 w-4' />
                                Marcar como no leído
                            </Dropdown.Item>
                        </Dropdown.Menu>
                    </Dropdown.Popover>
                </Dropdown>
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
            await setTags.send({ uid: message.uid, folder, keywords: next });
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo etiquetar.'));
        }
    };

    return (
        <Popover isOpen={open} onOpenChange={setOpen}>
            <Button
                variant='ghost'
                size='sm'
                isIconOnly
                className='h-8 w-8'
                aria-label='Etiquetas'
            >
                <Tag className='h-4 w-4' />
            </Button>
            <Popover.Content placement='bottom' className='w-56 p-1.5'>
                <p className='px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'>
                    Etiquetas
                </p>
                {tags.length === 0 ? (
                    <p className='px-2 py-2 text-sm text-muted-foreground'>
                        No hay etiquetas. Créalas en la barra lateral.
                    </p>
                ) : (
                    <ul className='max-h-64 space-y-0.5 overflow-y-auto'>
                        {tags.map((tag) => {
                            const checked = message.keywords.includes(tag.keyword);
                            return (
                                <li key={tag.keyword}>
                                    <button
                                        type='button'
                                        onClick={() => void toggle(tag.keyword)}
                                        disabled={setTags.loading}
                                        className='flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent disabled:opacity-60'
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
                                                    viewBox='0 0 16 16'
                                                    className='h-3 w-3 text-white'
                                                    fill='none'
                                                    stroke='currentColor'
                                                    strokeWidth={2.5}
                                                >
                                                    <path d='M3 8.5l3.5 3.5L13 5' />
                                                </svg>
                                            )}
                                        </span>
                                        <span
                                            className='h-2 w-2 shrink-0 rounded-full'
                                            style={{ backgroundColor: tag.color }}
                                        />
                                        <span className='min-w-0 flex-1 truncate'>{tag.name}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </Popover.Content>
        </Popover>
    );
}
