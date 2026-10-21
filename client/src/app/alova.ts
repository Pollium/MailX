import { createAlova, invalidateCache } from 'alova';
import adapterFetch from 'alova/fetch';
import ReactHook from 'alova/react';
import { env } from '@/shared/config/env';
import { ApiError } from '@/shared/services/ApiError';
import { useAuthStore } from '@/modules/auth/store/auth';
import type { ApiErrorBody } from '@/shared/contracts/http';

// Cliente HTTP de la app. Adaptado a Mailu:
//  - auth por cookie de sesión: credentials 'include' + X-Requested-With (no Bearer).
//  - respuestas sin envoltura { data }: se devuelve el payload tal cual.
//  - errores { error: { code, message, fields } } -> ApiError.
export const alova = createAlova({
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

            // Sesión caducada o destruida en el servidor: volver al login en vez de
            // dejar la UI mostrando errores. /auth/login responde 401 con credenciales
            // incorrectas, que no es una sesión perdida.
            if (response.status === 401 && !method.url.includes('/auth/login')) {
                const { status, clearSession } = useAuthStore.getState();
                if (status === 'authenticated') clearSession();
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

// La caché de GET es por sesión: las URLs son las mismas para todas las cuentas
// (/mail/threads, /me, /users…), así que al cambiar la cuenta (logout, login con
// otra, sesión caducada) se vacía entera para no servir datos de la anterior.
useAuthStore.subscribe((state, prev) => {
    if (state.user?.email !== prev.user?.email) void invalidateCache();
});
