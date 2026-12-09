import { Skeleton } from '@heroui/react';
import { Inbox, Search } from 'lucide-react';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { MessageListHeader } from '@/modules/mail-legacy/components/MessageListHeader';
import { ThreadRow } from '@/modules/mail-legacy/components/ThreadRow';
import type {
    MailTag,
    MessageSummary,
    MessageThread,
} from '@/modules/mail-legacy/contracts/mail';

interface MessageListProps {
    folderName: string;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    error: unknown;
    threads: MessageThread[] | undefined;
    tagsByKeyword: Map<string, MailTag>;
    outgoing: boolean;
    activeTagName: string | null;
    onClearTag: () => void;
    selectedUid: number | null;
    onSelect: (uid: number) => void;
    onRefresh: () => void;
    onToggleFlag: (msg: MessageSummary) => void;
    onArchive: (msg: MessageSummary) => void;
    onDelete: (msg: MessageSummary) => void;
    onToggleSeen: (msg: MessageSummary) => void;
    onSpam: (msg: MessageSummary) => void;
    canArchive: boolean;
    canSpam: boolean;
    search: string;
    onSearch: (value: string) => void;
    total: number;
    page: number;
    pageSize: number;
    onPrev: () => void;
    onNext: () => void;
}

export function MessageList({
    folderName,
    isLoading,
    isFetching,
    isError,
    error,
    threads,
    tagsByKeyword,
    outgoing,
    activeTagName,
    onClearTag,
    selectedUid,
    onSelect,
    onRefresh,
    onToggleFlag,
    onArchive,
    onDelete,
    onToggleSeen,
    onSpam,
    canArchive,
    canSpam,
    search,
    onSearch,
    total,
    page,
    pageSize,
    onPrev,
    onNext,
}: MessageListProps) {
    return (
        <section className='flex min-w-0 flex-1 flex-col border-r bg-background lg:max-w-sm xl:max-w-md'>
            <MessageListHeader
                folderName={folderName}
                activeTagName={activeTagName}
                onClearTag={onClearTag}
                isFetching={isFetching}
                onRefresh={onRefresh}
                search={search}
                onSearch={onSearch}
                total={total}
                page={page}
                pageSize={pageSize}
                onPrev={onPrev}
                onNext={onNext}
            />

            <div className='min-h-0 flex-1 overflow-y-auto scrollbar-thin'>
                {isLoading ? (
                    <MessageListSkeleton />
                ) : isError ? (
                    <div className='m-4 rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive'>
                        {errorMessage(error, 'No se pudieron cargar los mensajes.')}
                    </div>
                ) : !threads || threads.length === 0 ? (
                    <ListEmptyState search={search} filtered={Boolean(activeTagName)} />
                ) : (
                    <ul className='divide-y divide-border/60'>
                        {threads.map((thread) => (
                            <ThreadRow
                                key={thread.root.uid}
                                thread={thread}
                                tagsByKeyword={tagsByKeyword}
                                outgoing={outgoing}
                                isSelected={thread.uids.includes(selectedUid ?? -1)}
                                onSelect={() => onSelect(thread.root.uid)}
                                onToggleFlag={() => onToggleFlag(thread.root)}
                                onArchive={() => onArchive(thread.root)}
                                onDelete={() => onDelete(thread.root)}
                                onToggleSeen={() => onToggleSeen(thread.root)}
                                onSpam={() => onSpam(thread.root)}
                                canArchive={canArchive}
                                canSpam={canSpam}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

function MessageListSkeleton() {
    return (
        <ul className='divide-y divide-border/60'>
            {Array.from({ length: 8 }).map((_, i) => (
                <li key={i} className='flex items-start gap-3 px-4 py-3'>
                    <Skeleton className='mt-0.5 h-4 w-4 rounded-sm' />
                    <Skeleton className='mt-0.5 h-8 w-8 rounded-full' />
                    <div className='min-w-0 flex-1 space-y-2'>
                        <div className='flex items-center justify-between gap-2'>
                            <Skeleton className='h-3.5 w-28' />
                            <Skeleton className='h-3 w-10' />
                        </div>
                        <Skeleton className='h-3.5 w-3/4' />
                        <Skeleton className='h-3 w-1/2' />
                    </div>
                </li>
            ))}
        </ul>
    );
}

function ListEmptyState({
    search,
    filtered,
}: {
    search: string;
    filtered: boolean;
}) {
    const title = search
        ? 'Sin resultados'
        : filtered
            ? 'Sin mensajes con esta etiqueta'
            : 'No hay mensajes';
    const subtitle = search
        ? `No encontramos correos para «${search}».`
        : filtered
            ? 'Ningún mensaje de esta carpeta tiene esta etiqueta.'
            : 'Esta carpeta está vacía.';
    const Icon = filtered ? Inbox : Search;
    return (
        <div className='flex h-full flex-col items-center justify-center px-6 py-16 text-center'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-muted-surface'>
                <Icon className='h-5 w-5 text-muted-foreground' />
            </div>
            <p className='mt-4 text-sm font-medium text-foreground'>{title}</p>
            <p className='mt-1 text-sm text-muted-foreground'>{subtitle}</p>
        </div>
    );
}
