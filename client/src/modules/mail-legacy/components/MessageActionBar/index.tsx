import { useEffect, useState } from 'react';
import { Button, Dropdown, Popover, Tooltip } from '@heroui/react';
import {
    Archive,
    ArrowLeft,
    ArrowRight,
    FolderInput,
    Forward,
    MailOpen,
    MoreHorizontal,
    ReplyAll,
    ShieldAlert,
    Star,
    Tag,
    Trash2,
    X,
} from 'lucide-react';
import type { Key } from 'react';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/services/toast';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { useSetMessageTags } from '@/modules/mail-legacy/hooks/useMail';
import type {
    MailFolder,
    MailTag,
    MessageFull,
} from '@/modules/mail-legacy/contracts/mail';

const GHOST_ICON =
    'inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent-surface hover:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50';

interface MessageActionBarProps {
    folder: string;
    message: MessageFull;
    tags: MailTag[];
    folders: MailFolder[];
    canArchive: boolean;
    canSpam: boolean;
    onReplyAll: () => void;
    onForward: () => void;
    onArchive: () => void;
    onSpam: () => void;
    onDelete: () => void;
    onMove: (toFolder: string) => void;
    onToggleFlag: () => void;
    onMarkUnread: () => void;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
    count: number;
    hasPrev: boolean;
    hasNext: boolean;
    actionPending: boolean;
}

export function MessageActionBar({
    folder,
    message,
    tags,
    folders,
    canArchive,
    canSpam,
    onReplyAll,
    onForward,
    onArchive,
    onSpam,
    onDelete,
    onMove,
    onToggleFlag,
    onMarkUnread,
    onClose,
    onPrev,
    onNext,
    count,
    hasPrev,
    hasNext,
    actionPending,
}: MessageActionBarProps) {
    const hasReplyAll = message.to.length + message.cc.length > 1;
    const moveTargets = folders.filter((f) => f.path !== folder);

    return (
        <div className='flex items-center gap-1 border-b border-border px-3 py-2'>
            <Button
                variant='ghost'
                size='sm'
                isIconOnly
                className='size-8 rounded-full'
                onPress={onClose}
                aria-label='Cerrar'
            >
                <X className='size-4' />
            </Button>

            <Tooltip delay={0} closeDelay={0}>
                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='size-8'
                    onPress={onDelete}
                    isDisabled={actionPending}
                    aria-label='Eliminar'
                >
                    <Trash2 className='size-4' />
                </Button>
                <Tooltip.Content placement='bottom'>Eliminar</Tooltip.Content>
            </Tooltip>

            {canArchive && (
                <Tooltip delay={0} closeDelay={0}>
                    <Button
                        variant='ghost'
                        size='sm'
                        isIconOnly
                        className='size-8'
                        onPress={onArchive}
                        isDisabled={actionPending}
                        aria-label='Archivar'
                    >
                        <Archive className='size-4' />
                    </Button>
                    <Tooltip.Content placement='bottom'>Archivar</Tooltip.Content>
                </Tooltip>
            )}

            {canSpam && (
                <Tooltip delay={0} closeDelay={0}>
                    <Button
                        variant='ghost'
                        size='sm'
                        isIconOnly
                        className='size-8'
                        onPress={onSpam}
                        isDisabled={actionPending}
                        aria-label='Marcar como spam'
                    >
                        <ShieldAlert className='size-4' />
                    </Button>
                    <Tooltip.Content placement='bottom'>Marcar como spam</Tooltip.Content>
                </Tooltip>
            )}

            <Tooltip delay={0} closeDelay={0}>
                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='size-8'
                    onPress={onToggleFlag}
                    isDisabled={actionPending}
                    aria-label='Destacar'
                >
                    <Star
                        className={cn('size-4', message.flagged && 'fill-yellow-400 text-yellow-500')}
                    />
                </Button>
                <Tooltip.Content placement='bottom'>
                    {message.flagged ? 'Quitar destacado' : 'Destacar'}
                </Tooltip.Content>
            </Tooltip>

            {moveTargets.length > 0 && (
                <Dropdown>
                    <Dropdown.Trigger
                        className={GHOST_ICON}
                        isDisabled={actionPending}
                        aria-label='Mover a'
                    >
                        <FolderInput className='size-4' />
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
                <span className='mr-1 text-xs text-muted-foreground'>
                    {count} {count === 1 ? 'mensaje' : 'mensajes'}
                </span>

                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='size-8'
                    onPress={onPrev}
                    isDisabled={!hasPrev}
                    aria-label='Conversación anterior'
                >
                    <ArrowLeft className='size-4' />
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    isIconOnly
                    className='size-8'
                    onPress={onNext}
                    isDisabled={!hasNext}
                    aria-label='Conversación siguiente'
                >
                    <ArrowRight className='size-4' />
                </Button>

                <Dropdown>
                    <Dropdown.Trigger className={GHOST_ICON} aria-label='Más acciones'>
                        <MoreHorizontal className='size-4' />
                    </Dropdown.Trigger>
                    <Dropdown.Popover placement='bottom end' className='w-56 p-1'>
                        <Dropdown.Menu
                            aria-label='Más acciones'
                            onAction={(key: Key) => {
                                if(key === 'reply-all') onReplyAll();
                                if(key === 'forward') onForward();
                                if(key === 'unread') onMarkUnread();
                            }}
                        >
                            {hasReplyAll ? (
                                <Dropdown.Item
                                    id='reply-all'
                                    className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm'
                                >
                                    <ReplyAll className='size-4' />
                                    Responder a todos
                                </Dropdown.Item>
                            ) : null}
                            <Dropdown.Item
                                id='forward'
                                className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm'
                            >
                                <Forward className='size-4' />
                                Reenviar
                            </Dropdown.Item>
                            <Dropdown.Item
                                id='unread'
                                isDisabled={actionPending}
                                className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm'
                            >
                                <MailOpen className='size-4' />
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
    // Copia local optimista: `message` no se actualiza hasta que llega la recarga, y
    // marcar una segunda etiqueta antes enviaba la lista sin la primera (que el
    // servidor borraba, porque reemplaza las keywords).
    const [keywords, setKeywords] = useState(message.keywords);
    useEffect(() => setKeywords(message.keywords), [message.keywords]);

    const toggle = async (keyword: string) => {
        const next = keywords.includes(keyword)
            ? keywords.filter((k) => k !== keyword)
            : [...keywords, keyword];
        setKeywords(next);
        try {
            await setTags.send({ uid: message.uid, folder, keywords: next });
        } catch (err) {
            setKeywords(message.keywords);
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
                            const checked = keywords.includes(tag.keyword);
                            return (
                                <li key={tag.keyword}>
                                    <button
                                        type='button'
                                        onClick={() => void toggle(tag.keyword)}
                                        disabled={setTags.loading}
                                        className='flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent-surface disabled:opacity-60'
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
