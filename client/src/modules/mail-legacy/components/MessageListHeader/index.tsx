import * as React from 'react';
import { Button, Tooltip } from '@heroui/react';
import { ListFilter, RefreshCw, Search, X } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { MessageListPagination } from '@/modules/mail-legacy/components/MessageListPagination';

interface MessageListHeaderProps {
    folderName: string;
    activeTagName: string | null;
    onClearTag: () => void;
    isFetching: boolean;
    onRefresh: () => void;
    search: string;
    onSearch: (value: string) => void;
    total: number;
    page: number;
    pageSize: number;
    onPrev: () => void;
    onNext: () => void;
}

export function MessageListHeader({
    folderName,
    activeTagName,
    onClearTag,
    isFetching,
    onRefresh,
    search,
    onSearch,
    total,
    page,
    pageSize,
    onPrev,
    onNext,
}: MessageListHeaderProps) {
    const [draft, setDraft] = React.useState(search);
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useEffect(() => {
        setDraft(search);
    }, [search]);

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== '/') return;
            const el = document.activeElement;
            const typing =
                el instanceof HTMLInputElement ||
                el instanceof HTMLTextAreaElement ||
                (el instanceof HTMLElement && el.isContentEditable);
            if (typing) return;
            e.preventDefault();
            inputRef.current?.focus();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const rangeStart = total === 0 ? 0 : page * pageSize + 1;
    const rangeEnd = Math.min((page + 1) * pageSize, total);

    return (
        <div className='flex flex-col gap-2 px-3 pt-3'>
            <div className='relative'>
                <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                <input
                    ref={inputRef}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') onSearch(draft.trim());
                        if (e.key === 'Escape') {
                            setDraft('');
                            onSearch('');
                            inputRef.current?.blur();
                        }
                    }}
                    placeholder='Buscar correo… (pulsa /)'
                    className='h-10 w-full rounded-xl border border-border bg-background pl-9 pr-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground'
                />
                {draft && (
                    <button
                        type='button'
                        aria-label='Limpiar búsqueda'
                        onClick={() => {
                            setDraft('');
                            onSearch('');
                        }}
                        className='absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground hover:text-foreground'
                    >
                        <X className='h-4 w-4' />
                    </button>
                )}
            </div>
            <div className='flex items-center justify-between gap-2'>
                <h2 className='flex min-w-0 items-center gap-2 truncate text-xs font-medium text-muted-foreground'>
                    {activeTagName ? (
                        <span className='flex items-center gap-1.5'>
                            <ListFilter className='size-3.5' />
                            {activeTagName}
                        </span>
                    ) : (
                        folderName
                    )}
                </h2>
                <div className='flex items-center gap-1'>
                    {total > 0 && (
                        <span className='mr-1 text-xs tabular-nums text-muted-foreground'>
                            {rangeStart}–{rangeEnd} de {total}
                        </span>
                    )}
                    <MessageListPagination
                        total={total}
                        page={page}
                        pageSize={pageSize}
                        onPrev={onPrev}
                        onNext={onNext}
                    />
                    <Tooltip delay={0} closeDelay={0}>
                        <Button
                            variant='ghost'
                            size='sm'
                            isIconOnly
                            className='h-8 w-8'
                            onPress={onRefresh}
                            aria-label='Actualizar'
                        >
                            <RefreshCw
                                className={cn('h-4 w-4', isFetching && 'animate-spin')}
                            />
                        </Button>
                        <Tooltip.Content placement='bottom'>Actualizar</Tooltip.Content>
                    </Tooltip>
                </div>
            </div>

            {activeTagName && (
                <button
                    type='button'
                    onClick={onClearTag}
                    className='inline-flex w-fit items-center gap-1.5 rounded-full border bg-accent-surface/60 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent-surface'
                >
                    <ListFilter className='h-3 w-3' />
                    Filtrando por «{activeTagName}»
                    <X className='h-3 w-3' />
                </button>
            )}
        </div>
    );
}
