import * as React from 'react';
import { Inbox } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthStore } from '@/modules/auth/store/auth';
import { mailPathFor } from '@/modules/auth/hooks/useAccountSwitch';
import { AccountRail } from '@/modules/auth/components/AccountRail';
import {
    useFolders,
    useMailListsRefresh,
    useMailRefresh,
    useTags,
    useThreadMessages,
    useThreads,
} from '@/modules/mail/hooks/useMail';
import { useMailActions } from '@/modules/mail/hooks/useMailActions';
import { Composer } from '@/modules/mail/components/Composer';
import type { ComposeContext, ComposeMode } from '@/modules/mail/components/Composer';
import type { MessageSummary } from '@/modules/mail/contracts/mail';
import { FolderSidebar } from '@/modules/mail/components/FolderSidebar';
import { MessageList } from '@/modules/mail/components/MessageList';
import { MessageReader } from '@/modules/mail/components/MessageReader';
import { tagMap } from '@/modules/mail/components/TagChip';
import { parseMailto } from '@/modules/mail/utils/composerUtils';

const PAGE_SIZE = 50;

const parseSlot = (raw: string | undefined) => (raw && /^\d+$/.test(raw) ? Number(raw) : null);

// La cuenta va en la ruta (/mail/u/:slot) para que cada pestaña recuerde la suya y
// un enlace o un recargo vuelvan a la misma cuenta. La ruta y la cuenta activa del
// store se mantienen iguales en los dos sentidos:
//  - si cambia la ruta (barra de cuentas, enlace, atrás), se activa esa cuenta;
//  - si cambia la cuenta activa por otro lado (añadir cuenta, sesión caducada,
//    cerrar la activa), se reescribe la ruta.
function MailAccountRoute() {
    const navigate = useNavigate();
    const slot = parseSlot(useParams().slot);
    const activeSlot = useAuthStore((s) => s.activeSlot);
    const alive = useAuthStore((s) =>
        s.accounts.some((a) => a.slot === slot && !a.expired && a.user),
    );
    const activate = useAuthStore((s) => s.activate);
    // Empieza en la ruta actual: al montarse (p. ej. al cambiar la cuenta activa,
    // que vuelve a montar la página) manda el store. Un enlace o un recargo ya
    // llegan con esa cuenta activa desde AuthBootstrap.
    const lastSlot = React.useRef(slot);

    React.useLayoutEffect(() => {
        const routeChanged = lastSlot.current !== slot;
        lastSlot.current = slot;
        if (routeChanged && slot != null && alive) {
            if (slot !== activeSlot) activate(slot);
            return;
        }
        if (activeSlot != null && slot !== activeSlot) {
            void navigate(mailPathFor(activeSlot), { replace: true });
        }
    }, [slot, activeSlot, alive, activate, navigate]);

    if (slot == null || slot !== activeSlot) return null;
    return <MailPage />;
}

function MailPage() {
    const { user } = useSession();
    const [activeFolder, setActiveFolder] = React.useState('');
    const [activeTag, setActiveTag] = React.useState<string | null>(null);
    const [page, setPage] = React.useState(0);
    const [search, setSearch] = React.useState('');
    const [selectedUid, setSelectedUid] = React.useState<number | null>(null);
    const [composeOpen, setComposeOpen] = React.useState(false);
    const [composeContext, setComposeContext] =
        React.useState<ComposeContext | null>(null);

    React.useEffect(() => {
        setActiveFolder('');
        setActiveTag(null);
        setPage(0);
        setSearch('');
        setSelectedUid(null);
    }, [user?.email]);

    const folders = useFolders();
    const tags = useTags();
    const threads = useThreads(activeFolder, page, PAGE_SIZE, search);
    const refresh = useMailRefresh();
    const refreshLists = useMailListsRefresh();

    const activeThread = React.useMemo(() => {
        if (selectedUid == null) return null;
        return (
            threads.data?.threads.find((t) => t.uids.includes(selectedUid)) ?? null
        );
    }, [threads.data?.threads, selectedUid]);

    const threadUids = activeThread?.uids ?? [];
    const threadMessages = useThreadMessages(activeFolder, threadUids);

    // El hilo abierto ya no está en la lista (otra página, borrado en otro cliente…):
    // se cierra el lector en vez de dejarlo vacío o con error.
    React.useEffect(() => {
        if (selectedUid != null && threads.data && !threads.loading && !activeThread) {
            setSelectedUid(null);
        }
    }, [selectedUid, threads.data, threads.loading, activeThread]);

    // Abrir un hilo no leído lo marca \Seen en el servidor: se refrescan lista y
    // contadores (sin volver a pedir el cuerpo) para quitar el indicador.
    const openedUnread =
        Boolean(activeThread?.unreadCount) &&
        !threadMessages.loading &&
        threadMessages.messages.length > 0;
    React.useEffect(() => {
        if (openedUnread) refreshLists();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openedUnread]);
    const latestMessage = threadMessages.messages.length
        ? threadMessages.messages[threadMessages.messages.length - 1]
        : undefined;

    const tagsByKeyword = React.useMemo(() => tagMap(tags.data), [tags.data]);

    // Se borró la etiqueta por la que se estaba filtrando: quitar el filtro.
    React.useEffect(() => {
        if (activeTag && !tags.loading && !tagsByKeyword.has(activeTag)) setActiveTag(null);
    }, [activeTag, tags.loading, tagsByKeyword]);
    const activeTagName = activeTag
        ? (tagsByKeyword.get(activeTag)?.name ?? activeTag)
        : null;

    const archiveFolder = folders.data?.find((f) => f.specialUse === 'archive');
    const junkFolder = folders.data?.find((f) => f.specialUse === 'junk');
    const activeMeta = folders.data?.find((f) => f.path === activeFolder);
    const canArchive =
        Boolean(archiveFolder) &&
        activeMeta?.specialUse !== 'archive' &&
        activeMeta?.specialUse !== 'trash';
    const canSpam =
        Boolean(junkFolder) &&
        activeMeta?.specialUse !== 'junk' &&
        activeMeta?.specialUse !== 'trash';

    const outgoing =
        activeMeta?.specialUse === 'sent' || activeMeta?.specialUse === 'drafts';

    React.useEffect(() => {
        if (activeFolder || !folders.data || folders.data.length === 0) return;
        const inbox = folders.data.find((f) => f.specialUse === 'inbox');
        const fallback = inbox?.path ?? folders.data[0]?.path;
        if (fallback) setActiveFolder(fallback);
    }, [folders.data, activeFolder]);

    const selectFolder = (path: string) => {
        setActiveFolder(path);
        setActiveTag(null);
        setPage(0);
        setSearch('');
        setSelectedUid(null);
    };

    const selectTag = (keyword: string | null) => {
        setActiveTag(keyword);
        setSelectedUid(null);
    };

    const runSearch = (value: string) => {
        setSearch(value);
        setPage(0);
        setSelectedUid(null);
    };

    const visibleThreads = React.useMemo(() => {
        const list = threads.data?.threads;
        if (!list) return list;
        if (!activeTag) return list;
        return list.filter((t) =>
            t.messages.some((m) => m.keywords.includes(activeTag)),
        );
    }, [threads.data?.threads, activeTag]);

    const openCompose = (
        mode: ComposeMode | 'new' = 'new',
        msg = latestMessage,
    ) => {
        if (mode === 'new' || !msg) {
            setComposeContext(null);
        } else {
            setComposeContext({ mode, message: msg });
        }
        setComposeOpen(true);
    };

    // Enlaces mailto: dentro de un correo -> redactor propio con los campos precargados.
    const composeMailto = (href: string) => {
        setComposeContext({ mode: 'new', draft: parseMailto(href) });
        setComposeOpen(true);
    };

    const selectedIndex = visibleThreads
        ? visibleThreads.findIndex((t) => t.uids.includes(selectedUid ?? -1))
        : -1;
    const hasPrev = selectedIndex > 0;
    const hasNext = selectedIndex >= 0 && visibleThreads
        ? selectedIndex < visibleThreads.length - 1
        : false;

    const step = (delta: number) => {
        if (!visibleThreads || selectedIndex < 0) return;
        const next = visibleThreads[selectedIndex + delta];
        if (next) setSelectedUid(next.root.uid);
    };

    const { toggleFlag, toggleSeen, moveTo, archive, spam, remove, actionPending } =
        useMailActions({
            activeFolder,
            archiveFolder,
            junkFolder,
            selectedUid,
            setSelectedUid,
        });

    // Marcar como no leído el hilo abierto obliga a cerrarlo: al recargarse el
    // mensaje, el servidor lo volvería a marcar leído (FETCH RFC822 + STORE \Seen).
    const changeSeen = (msg: Pick<MessageSummary, 'uid' | 'seen' | 'flagged'>) => {
        if (msg.seen && activeThread?.uids.includes(msg.uid)) setSelectedUid(null);
        void toggleSeen(msg);
    };

    const inboxUnread = folders.data?.find((f) => f.specialUse === 'inbox')?.unread;

    return (
        <div className='flex h-full min-h-0 w-full overflow-hidden'>
            <AccountRail activeUnread={inboxUnread} />
            <FolderSidebar
                folders={folders.data}
                tags={tags.data}
                isLoading={folders.loading}
                isError={Boolean(folders.error)}
                activeFolder={activeFolder}
                activeTag={activeTag}
                onSelect={selectFolder}
                onSelectTag={selectTag}
                onCompose={() => openCompose('new')}
            />

            <MessageList
                folderName={activeMeta?.name ?? 'Correo'}
                isLoading={threads.loading && !threads.data}
                isFetching={threads.loading}
                isError={Boolean(threads.error)}
                error={threads.error}
                threads={visibleThreads}
                tagsByKeyword={tagsByKeyword}
                outgoing={outgoing}
                activeTagName={activeTagName}
                onClearTag={() => selectTag(null)}
                selectedUid={selectedUid}
                onSelect={setSelectedUid}
                onRefresh={refresh}
                onToggleFlag={(m) => void toggleFlag(m)}
                onArchive={(m) => void archive(m)}
                onDelete={(m) => void remove(m)}
                onToggleSeen={changeSeen}
                onSpam={(m) => void spam(m)}
                canArchive={canArchive}
                canSpam={canSpam}
                search={search}
                onSearch={runSearch}
                total={threads.data?.total ?? 0}
                page={page}
                pageSize={PAGE_SIZE}
                onPrev={() => {
                    setPage((p) => Math.max(0, p - 1));
                    setSelectedUid(null);
                }}
                onNext={() => {
                    setPage((p) => p + 1);
                    setSelectedUid(null);
                }}
            />

            {selectedUid == null ? (
                <EmptyReader />
            ) : (
                <MessageReader
                    folder={activeFolder}
                    isLoading={threadMessages.loading}
                    isError={Boolean(threadMessages.error)}
                    error={threadMessages.error}
                    messages={threadMessages.messages}
                    tags={tags.data ?? []}
                    folders={folders.data ?? []}
                    canArchive={canArchive}
                    canSpam={canSpam}
                    actionPending={actionPending}
                    onReply={() => openCompose('reply')}
                    onReplyAll={() => openCompose('replyAll')}
                    onForward={() => openCompose('forward')}
                    onArchive={() => latestMessage && void archive(latestMessage)}
                    onSpam={() => latestMessage && void spam(latestMessage)}
                    onDelete={() => latestMessage && void remove(latestMessage)}
                    onMove={(toFolder) =>
                        latestMessage &&
                        void moveTo(latestMessage, toFolder, 'Mensaje movido.')
                    }
                    onToggleFlag={() =>
                        latestMessage && void toggleFlag(latestMessage)
                    }
                    onMarkUnread={() =>
                        latestMessage && changeSeen(latestMessage)
                    }
                    onMailto={composeMailto}
                    onClose={() => setSelectedUid(null)}
                    onPrev={() => step(-1)}
                    onNext={() => step(1)}
                    hasPrev={hasPrev}
                    hasNext={hasNext}
                />
            )}

            <Composer
                open={composeOpen}
                context={composeContext}
                onClose={() => setComposeOpen(false)}
            />
        </div>
    );
}

function EmptyReader() {
    return (
        <div className='m-2 hidden min-w-0 flex-1 flex-col items-center justify-center rounded-2xl border border-border bg-background p-6 text-center md:flex'>
            <div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-muted-surface'>
                <Inbox className='h-7 w-7 text-muted-foreground' />
            </div>
            <p className='mt-4 text-base font-medium text-foreground'>
                Nada abierto
            </p>
            <p className='mt-1 max-w-xs text-sm text-muted-foreground'>
                Elige una conversación de la lista para leerla aquí.
            </p>
        </div>
    );
}

export default MailAccountRoute;
