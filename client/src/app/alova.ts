import { createAlova } from 'alova';
import adapterFetch from 'alova/fetch';
import ReactHook from 'alova/react';
import { env } from '@/shared/config/env';
import { ApiError } from '@/shared/services/ApiError';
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
        async onSuccess(response) {
            if (response.status === 204 || response.status === 205) return undefined;

            const payload = await response.json().catch(() => undefined);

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
