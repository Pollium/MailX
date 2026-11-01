import { createAlova, invalidateCache } from 'alova';
import adapterFetch from 'alova/fetch';
import ReactHook from 'alova/react';
import { env } from '@/shared/config/env';
import { ApiError } from '@/shared/services/ApiError';
import { notify } from '@/shared/services/toast';
import { useAuthStore } from '@/modules/auth/store/auth';
import { ACCOUNT_HEADER, NEW_ACCOUNT } from '@/modules/auth/contracts/auth';
import type { ApiErrorBody } from '@/shared/contracts/http';

// Cliente HTTP de la app. Adaptado a Mailu:
//  - auth por cookie de sesión: credentials 'include' + X-Requested-With (no Bearer).
//  - respuestas sin envoltura { data }: se devuelve el payload tal cual.
//  - errores { error: { code, message, fields } } -> ApiError.
//  - varias cuentas: cada petición lleva X-Mailu-Account con la cuenta activa.
const base = createAlova({
    baseURL: env.apiUrl,
    requestAdapter: adapterFetch(),
    statesHook: ReactHook,
    cacheFor: {
        GET: 30_000,
    },

    beforeRequest(method) {
        method.config.credentials = 'include';
        method.config.headers['Content-Type'] = 'application/json';
        method.config.headers['X-Requested-With'] = 'XMLHttpRequest';
    },

    responded: {
        async onSuccess(response, method) {
            if (response.status === 204 || response.status === 205) return undefined;

            const payload = await response.json().catch(() => undefined);

            // Sesión caducada o destruida en el servidor. /auth/login responde 401
            // con credenciales incorrectas, que no es una sesión perdida.
            if (response.status === 401 && !method.url.includes('/auth/login')) {
                const raw = (method.config.headers as Record<string, string>)[ACCOUNT_HEADER];
                if (raw && /^\d+$/.test(raw)) expire(Number(raw));
            }

            if (!response.ok) {
                const body = payload as ApiErrorBody | undefined;
                throw new ApiError(
                    response.status,
                    body?.error?.message ?? response.statusText,
                    body?.error?.code ?? 'UNKNOWN',
                    body?.error?.fields,
                    payload,
                );
            }

            return payload;
        },

        onError(error) {
            if (error instanceof ApiError) throw error;
            throw new ApiError(0, 'Network request failed', 'NETWORK', undefined, undefined, {
                cause: error,
            });
        },
    },
});

// Solo esa cuenta queda marcada: las demás siguen abiertas. Si era la activa se
// pasa a la siguiente; sin ninguna viva, ProtectedGuard lleva al login.
function expire(slot: number) {
    const { accounts, activeSlot, markExpired } = useAuthStore.getState();
    const lost = accounts.find((a) => a.slot === slot && !a.expired);
    if (!lost) return;
    const next = markExpired(slot);
    if (slot !== activeSlot || next == null) return;
    const now = useAuthStore.getState().accounts.find((a) => a.slot === next);
    notify.warning(`La sesión de ${lost.email} caducó. Ahora estás en ${now?.email ?? 'otra cuenta'}.`);
}

type WithHeaders = { headers?: Record<string, string> } | undefined;

// La cabecera se pone al crear el Method (no en beforeRequest) porque alova calcula
// ahí la clave de caché con las cabeceras: así la caché queda separada por cuenta y
// /mail/threads de una cuenta nunca se sirve a otra.
function withAccount<C>(config: C): C {
    const { activeSlot } = useAuthStore.getState();
    const c = (config ?? {}) as NonNullable<WithHeaders>;
    return {
        ...c,
        headers: {
            [ACCOUNT_HEADER]: activeSlot == null ? NEW_ACCOUNT : String(activeSlot),
            ...c.headers,
        },
    } as C;
}

export const alova: typeof base = Object.assign(Object.create(base) as typeof base, {
    Get: ((url, config) => base.Get(url, withAccount(config))) as typeof base.Get,
    Head: ((url, config) => base.Head(url, withAccount(config))) as typeof base.Head,
    Options: ((url, config) => base.Options(url, withAccount(config))) as typeof base.Options,
    Post: ((url, data, config) => base.Post(url, data, withAccount(config))) as typeof base.Post,
    Put: ((url, data, config) => base.Put(url, data, withAccount(config))) as typeof base.Put,
    Patch: ((url, data, config) => base.Patch(url, data, withAccount(config))) as typeof base.Patch,
    Delete: ((url, data, config) => base.Delete(url, data, withAccount(config))) as typeof base.Delete,
    Request: ((config) => base.Request(withAccount(config))) as typeof base.Request,
});

// Una posición puede pasar a ser de otra cuenta (se cierra una y se añade otra en
// su hueco): entonces la caché de esa posición ya no vale y se vacía entera.
const accountsKey = (accounts: { slot: number; email: string }[]) =>
    accounts.map((a) => `${a.slot}:${a.email.toLowerCase()}`).join(',');

useAuthStore.subscribe((state, prev) => {
    if (accountsKey(state.accounts) !== accountsKey(prev.accounts)) void invalidateCache();
});
