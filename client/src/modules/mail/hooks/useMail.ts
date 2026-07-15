import { useEffect, useRef, useState } from 'react';
import { useRequest, useWatcher } from 'alova/client';
import { invalidateCache } from 'alova';
import { mailApi } from '@/modules/mail/api/api';
import { useMailSync } from '@/modules/mail/hooks/mailSync';
import type { MessageFull } from '@/modules/mail/contracts/mail';

// Tras una mutación: limpiar caché y bumpear la revisión para que las queries
// (useWatcher) montadas se vuelvan a pedir con datos frescos.
const refreshAll = (invalidate: () => void) => {
    void invalidateCache().then(invalidate);
};

// --- Queries -------------------------------------------------------------

export const useFolders = () => {
    const revision = useMailSync((s) => s.revision);
    return useWatcher(() => mailApi.folders(), [revision], {
        immediate: true,
        initialData: [],
    });
};

export const useTags = () => {
    const revision = useMailSync((s) => s.revision);
    return useWatcher(() => mailApi.tags(), [revision], {
        immediate: true,
        initialData: [],
    });
};

export const useThreads = (
    folder: string,
    page: number,
    pageSize: number,
    search: string,
) => {
    const revision = useMailSync((s) => s.revision);
    return useWatcher(
        () => mailApi.threads(folder, page, pageSize, search),
        [folder, page, pageSize, search, revision],
        { immediate: Boolean(folder) },
    );
};

// Carga en paralelo los cuerpos de los mensajes de un hilo (equivalente a
// useQueries de react-query). Awaitear un Method dispara el request usando caché.
export const useThreadMessages = (folder: string, uids: number[]) => {
    const revision = useMailSync((s) => s.revision);
    const [messages, setMessages] = useState<MessageFull[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const prevSig = useRef('');

    const sig = `${folder}|${uids.join(',')}`;

    useEffect(() => {
        if (!folder || uids.length === 0) {
            setMessages([]);
            setError(null);
            setLoading(false);
            prevSig.current = sig;
            return;
        }

        let active = true;
        // Al cambiar de hilo se vacía para no mostrar el mensaje anterior; un mero
        // refresco (revisión) conserva los datos mientras se recargan.
        if (prevSig.current !== sig) {
            setMessages([]);
            prevSig.current = sig;
        }
        setLoading(true);
        setError(null);

        Promise.all(uids.map((uid) => mailApi.message(folder, uid)))
            .then((result) => {
                if (!active) return;
                setMessages(result);
                setLoading(false);
            })
            .catch((err: unknown) => {
                if (!active) return;
                setError(err);
                setLoading(false);
            });

        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sig, revision]);

    return { messages, loading, error };
};

// Refresco manual (botón «Actualizar») + tras crear/borrar/mover, etc.
export const useMailRefresh = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    return () => refreshAll(invalidate);
};

// --- Mutaciones ----------------------------------------------------------

export const useSetFlag = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.setFlag, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useMoveMessage = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.move, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useDeleteMessage = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.remove, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useSendMessage = () => useRequest(mailApi.send, { immediate: false });

export const useSetMessageTags = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.setMessageTags, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useCreateTag = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.createTag, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useDeleteTag = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.deleteTag, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useCreateFolder = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.createFolder, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

export const useDeleteFolder = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.deleteFolder, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

// Cuota del buzón para QuotaBar.
export const useQuota = () => useRequest(mailApi.quota);
