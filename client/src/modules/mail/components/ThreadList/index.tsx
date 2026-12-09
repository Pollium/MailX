import Page from '@/shared/components/layout/Page';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import Empty from '@/shared/components/ui/Empty';
import Failure from '@/shared/components/ui/Failure';
import Pill from '@/shared/components/ui/Pill';
import RowsLoading from '@/shared/components/ui/RowsLoading';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import ComposeTool from '@/modules/mail/components/ComposeTool';
import Pager from '@/modules/mail/components/Pager';
import ThreadRow from '@/modules/mail/components/ThreadRow';
import ThreadTools from '@/modules/mail/components/ThreadTools';
import { mailRoutes } from '@/modules/mail/contracts/mail';
import { useMailbox } from '@/modules/mail/hooks/useMailbox';
import { useThreadActions } from '@/modules/mail/hooks/useThreadActions';
import { PAGE_SIZE, useThreads } from '@/modules/mail/hooks/useThreads';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { iconOf, isOutgoing, labelOf } from '@/modules/mail/utils/folders';
import { taggedWith, threadWith } from '@/modules/mail/utils/threads';
import { useDebounced } from '@/shared/hooks/useDebounced';
import { useHotkeys } from '@/shared/hooks/useHotkeys';
import { QueryState } from '@pollium/readable-react/states/QueryState';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { RotateCw, X } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SEARCH_DELAY_MS = 300;

const isFocusLost = (): boolean => document.activeElement === null || document.activeElement === document.body || !document.contains(document.activeElement);

const focusRow = (step: number) => {
    const rows = [...document.querySelectorAll<HTMLButtonElement>('[data-thread-row]')];
    const index = rows.findIndex((row) => row === document.activeElement);
    rows[Math.max(0, Math.min(rows.length - 1, index + step))]?.focus();
};

const ThreadList = () => {
    const { view, go } = useMailbox();
    const { state } = useLocation();
    const threads = useThreads(view);
    const rows = useRef<HTMLDivElement>(null);
    const isReady = threads.data !== null;
    const tags = useQuery(mailRoutes.tags).data ?? [];
    const actions = useThreadActions();
    const [text, setText] = useState(view.search);
    const settled = useDebounced(text.trim(), SEARCH_DELAY_MS);
    const tag = tags.find((item) => item.keyword === view.tag);
    const label = labelOf(actions.current);
    const isSplit = view.open !== null;
    const selected = view.open === null ? undefined : threadWith(threads.data?.threads ?? [], view.open)?.root.uid;

    const search = useEffectEvent((value: string) => {
        if(value !== view.search) go({ search: value, page: 0 }, true);
    });

    useEffect(() => search(settled), [settled]);

    const rowOf = (uid: number | null | undefined) => uid == null ? null : rows.current?.querySelector<HTMLElement>(`[data-thread-row="${uid}"]`);

    const settleFocus = useEffectEvent(() => {
        if(isSplit) return rowOf(selected)?.scrollIntoView({ block: 'nearest' });
        const from = rowOf((state as { from?: number | null } | null)?.from);
        if(from != null) return from.focus();
        if(isFocusLost()) rows.current?.focus({ preventScroll: true });
    });

    useEffect(() => {
        if(isReady) settleFocus();
    }, [isReady, view.open]);

    useHotkeys(isSplit ? {} : { j: () => focusRow(1), k: () => focusRow(-1) });

    const bar = (
        <Bar
            actions={(
                <>
                    <SearchBox value={text} onChange={setText} placeholder={isSplit ? 'Buscar' : `Buscar en ${label}`} isCompact={isSplit} />
                    <Tool icon={RotateCw} hint='Actualizar' isDisabled={threads.fetching} onPress={threads.reload} />
                    <Pager page={view.page} pageSize={PAGE_SIZE} total={threads.data?.total ?? 0} isCompact={isSplit} onPage={(page) => go({ page, open: null })} />
                    <span className='lg:hidden'><ComposeTool /></span>
                </>
            )}
        >
            <Crumb icon={iconOf(actions.current)} label={label} count={threads.data?.total ?? null} />
            {tag === undefined ? null : (
                <Pill>
                    <span className='size-2 rounded-full' style={{ backgroundColor: tag.color }} aria-hidden='true' />
                    {tag.name}
                    <button type='button' aria-label='Quitar filtro' onClick={() => go({ tag: null })} className='-me-1 grid size-4 place-items-center rounded-full text-muted hover:bg-pressed hover:text-foreground'>
                        <X className='size-3' aria-hidden='true' />
                    </button>
                </Pill>
            )}
        </Bar>
    );

    return (
        <Page bar={bar}>
            <div ref={rows} tabIndex={-1} className='@container outline-none'>
                <QueryState
                    query={threads}
                    loading={<RowsLoading />}
                    failed={(error, retry) => <Failure error={error} onRetry={retry} copy={mailCopy} />}
                    isEmpty={(page) => page.threads.length === 0}
                    empty={<Empty>{view.search === '' ? `No hay nada en ${label}.` : `Nada coincide con «${view.search}».`}</Empty>}
                >
                    {(page) => {
                        const visible = taggedWith(page.threads, view.tag);
                        if(visible.length === 0) return <Empty>Ninguna conversación de esta página tiene «{tag?.name ?? view.tag}».</Empty>;

                        return visible.map((thread) => (
                            <ThreadRow
                                key={thread.root.uid}
                                thread={thread}
                                tags={tags}
                                isOutgoing={isOutgoing(actions.current)}
                                isSelected={thread.root.uid === selected}
                                onOpen={() => go({ open: thread.root.uid }, isSplit)}
                                tools={<ThreadTools thread={thread} actions={actions} />}
                            />
                        ));
                    }}
                </QueryState>
            </div>
        </Page>
    );
};

export default ThreadList;
