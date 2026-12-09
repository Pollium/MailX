import Page from '@/shared/components/layout/Page';
import Bar from '@/shared/components/ui/Bar';
import Faces from '@/shared/components/ui/Faces';
import Failure from '@/shared/components/ui/Failure';
import Pill from '@/shared/components/ui/Pill';
import Tool from '@/shared/components/ui/Tool';
import MessageCard from '@/modules/mail/components/MessageCard';
import QuickReply from '@/modules/mail/components/QuickReply';
import ReaderLoading from '@/modules/mail/components/ReaderLoading';
import ReaderTools from '@/modules/mail/components/ReaderTools';
import { mailRoutes } from '@/modules/mail/contracts/mail';
import { useMailbox } from '@/modules/mail/hooks/useMailbox';
import { useReaderCommands } from '@/modules/mail/hooks/useReaderCommands';
import { useThreads } from '@/modules/mail/hooks/useThreads';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { markOpened } from '@/modules/mail/services/threads';
import { useComposer } from '@/modules/mail/store/composer';
import { nameOf, sendersOf } from '@/modules/mail/utils/address';
import { parseMailto } from '@/modules/mail/utils/composer';
import { tagsOf } from '@/modules/mail/utils/tags';
import { taggedWith } from '@/modules/mail/utils/threads';
import { useHotkeys } from '@/shared/hooks/useHotkeys';
import { useQueries } from '@pollium/readable-react/query/useQueries';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { ArrowLeft, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

interface ReaderProps{
    uid: number;
}

const Reader = ({ uid }: ReaderProps) => {
    const { view, go } = useMailbox();
    const threads = useThreads(view);
    const tags = useQuery(mailRoutes.tags).data ?? [];
    const compose = useComposer((state) => state.open);
    const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set());
    const article = useRef<HTMLElement>(null);

    const list = taggedWith(threads.data?.threads ?? [], view.tag);
    const index = list.findIndex((thread) => thread.uids.includes(uid));
    const thread = list[index];
    const uids = thread?.uids ?? [uid];
    const queries = useQueries(mailRoutes.message, uids.map((id) => ({ path: { uid: id }, query: { folder: view.folder } })));
    const messages = queries.flatMap((query) => query.data === null ? [] : [query.data]);
    const failed = queries.find((query) => query.error !== undefined)?.error;
    const isLoaded = messages.length === uids.length;
    const hadUnread = (thread?.unreadCount ?? 0) > 0;
    const subject = thread?.subject ?? messages[0]?.subject ?? '';
    const title = subject !== '' ? subject : isLoaded ? '(sin asunto)' : '';

    const leave = () => go({ open: null });
    const step = (delta: number) => {
        const next = list[index + delta];
        if(next !== undefined) go({ open: next.root.uid }, true);
    };
    const commands = useReaderCommands({ uids, messages, onLeave: leave });
    const opened = useEffectEvent(() => markOpened(uids));

    useEffect(() => {
        if(isLoaded && hadUnread) opened();
    }, [isLoaded, hadUnread]);

    useEffect(() => {
        article.current?.focus({ preventScroll: true });
    }, []);

    useHotkeys({ Escape: leave, j: () => step(1), k: () => step(-1), ...commands.keys });

    const toggle = (id: number) => setExpanded((current) => {
        const next = new Set(current);
        if(!next.delete(id)) next.add(id);
        return next;
    });

    const bar = (
        <Bar
            actions={(
                <>
                    {isLoaded ? <ReaderTools commands={commands} tags={tags} /> : null}
                    {index < 0 ? null : (
                        <span className='ms-1 flex items-center gap-0.5 border-s border-line ps-1.5'>
                            <span className='hidden px-1 text-xs tabular-nums text-muted sm:inline'>{index + 1} / {list.length}</span>
                            <Tool icon={ChevronUp} hint='Anterior · K' isDisabled={index === 0} onPress={() => step(-1)} />
                            <Tool icon={ChevronDown} hint='Siguiente · J' isDisabled={index === list.length - 1} onPress={() => step(1)} />
                        </span>
                    )}
                </>
            )}
        >
            <span className='lg:hidden'><Tool icon={ArrowLeft} hint='Volver · Esc' onPress={leave} /></span>
            <span className='hidden lg:inline-flex'><Tool icon={X} hint='Cerrar · Esc' onPress={leave} /></span>
        </Bar>
    );

    const latest = commands.latest;
    const marks = tagsOf([...new Set(messages.flatMap((message) => message.keywords))], tags);
    const senders = [...new Set(sendersOf(messages).map(nameOf))];
    const isThread = messages.length > 1;

    return (
        <Page bar={bar}>
            <article ref={article} tabIndex={-1} aria-label={title || 'Conversación'} className='@container mx-auto flex w-full max-w-3xl flex-col gap-3 px-3 py-6 outline-none sm:px-6'>
                <header className='mb-3 flex flex-col gap-3 empty:hidden'>
                    {title === '' ? null : <h1 className='text-2xl font-semibold tracking-tight text-pretty'>{title}</h1>}
                    {!isThread && marks.length === 0 ? null : (
                        <span className='flex flex-wrap items-center gap-1.5'>
                            {isThread ? (
                                <span className='me-1.5 flex items-center gap-2 text-xs text-muted' title={senders.join(', ')}>
                                    <Faces names={senders} size={20} />
                                    {messages.length} mensajes
                                </span>
                            ) : null}
                            {marks.map((tag) => (
                                <Pill key={tag.keyword}>
                                    <span className='size-2 rounded-full' style={{ backgroundColor: tag.color }} aria-hidden='true' />
                                    {tag.name}
                                </Pill>
                            ))}
                        </span>
                    )}
                </header>
                {failed !== undefined ? <Failure error={failed} onRetry={() => queries.forEach((query) => query.reload())} copy={mailCopy} />
                    : !isLoaded || latest === undefined ? <ReaderLoading />
                    : (
                        <>
                            {messages.map((message) => (
                                <MessageCard
                                    key={message.uid}
                                    message={message}
                                    folder={view.folder}
                                    isOpen={message === latest || expanded.has(message.uid)}
                                    onToggle={() => toggle(message.uid)}
                                    onCompose={(mode) => compose({ mode, message })}
                                    onMailto={(href) => compose({ mode: 'new', draft: parseMailto(href) })}
                                />
                            ))}
                            <div className='mt-4'>
                                <QuickReply key={latest.uid} message={latest} onExpand={(text) => compose({ mode: 'reply', message: latest, text })} />
                            </div>
                        </>
                    )}
            </article>
        </Page>
    );
};

export default Reader;
