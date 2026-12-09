import { useEffect, useState } from 'react';
import { useRequest, useWatcher } from 'alova/client';
import { invalidateCache } from 'alova';
import { mailApi } from '@/modules/mail-legacy/api/api';
import { useMailSync } from '@/modules/mail-legacy/hooks/mailSync';
import type { MessageFull } from '@/modules/mail-legacy/contracts/mail';

// Tras una mutación: limpiar caché y bumpear la revisión para que las queries
// (useWatcher) montadas se vuelvan a pedir con datos frescos.
const refreshAll = (invalidate: () => void) => {
    void invalidateCache().then(invalidate);
};

// --- Queries -------------------------------------------------------------

export const useFolders = () => {
    const revision = useMailSync((s) => s.revision);
    const listRevision = useMailSync((s) => s.listRevision);
    return useWatcher(() => mailApi.folders(), [revision, listRevision], {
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
    const listRevision = useMailSync((s) => s.listRevision);
    return useWatcher(
        () => mailApi.threads(folder, page, pageSize, search),
        [folder, page, pageSize, search, revision, listRevision],
        { immediate: Boolean(folder) },
    );
};

// Carga en paralelo los cuerpos de los mensajes de un hilo (equivalente a
// useQueries de react-query). Awaitear un Method dispara el request usando caché.
export const useThreadMessages = (folder: string, uids: number[]) => {
    const revision = useMailSync((s) => s.revision);
    const [result, setResult] = useState<{ sig: string; messages: MessageFull[]; error: unknown }>({
        sig: '',
        messages: [],
        error: null,
    });
    const [loading, setLoading] = useState(false);

    const sig = `${folder}|${uids.join(',')}`;
    const enabled = Boolean(folder) && uids.length > 0;

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        setLoading(true);

        Promise.all(uids.map((uid) => mailApi.message(folder, uid)))
            .then((messages) => {
                if (!active) return;
                setResult({ sig, messages, error: null });
                setLoading(false);
            })
            .catch((error: unknown) => {
                if (!active) return;
                setResult({ sig, messages: [], error });
                setLoading(false);
            });

        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sig, revision]);

    // Al cambiar de hilo no se muestran los mensajes del anterior y se informa
    // `loading` desde el primer render (antes el lector mostraba un error durante
    // un frame); un mero refresco (revisión) conserva los datos mientras recarga.
    const current = enabled && result.sig === sig;
    return {
        messages: current ? result.messages : [],
        loading: enabled && (loading || !current),
        error: current ? result.error : null,
    };
};

// Refresco manual (botón «Actualizar») + tras crear/borrar/mover, etc.
export const useMailRefresh = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    return () => refreshAll(invalidate);
};

// Solo carpetas y lista de hilos; los mensajes abiertos no se vuelven a pedir.
export const useMailListsRefresh = () => {
    const invalidateLists = useMailSync((s) => s.invalidateLists);
    return () => refreshAll(invalidateLists);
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

// Tras enviar se refresca: la carpeta Enviados y el flag «respondido» cambian.
export const useSendMessage = () => {
    const invalidate = useMailSync((s) => s.invalidate);
    const req = useRequest(mailApi.send, { immediate: false });
    req.onSuccess(() => refreshAll(invalidate));
    return req;
};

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
