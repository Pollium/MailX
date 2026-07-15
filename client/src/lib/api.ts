import type { ApiError } from '@/shared';

export class ApiClientError extends Error {
    readonly status: number;
    readonly fields?: Record<string, string>;

    constructor(
        status: number,
        message: string,
        fields?: Record<string, string>,
    ) {
        super(message);
        this.name = 'ApiClientError';
        this.status = status;
        this.fields = fields;
    }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`/api${path}`, {
        credentials: 'include',
        ...init,
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(init?.headers ?? {}),
        },
    });

    if (!res.ok) {
        let message = res.statusText || 'Error de red';
        let fields: Record<string, string> | undefined;
        try {
            const body = (await res.json()) as ApiError;
            if (body?.error) {
                message = body.error.message;
                fields = body.error.fields;
            }
        } catch {
        }
        throw new ApiClientError(res.status, message, fields);
    }

    if (res.status === 204 || res.status === 205) return undefined as T;
    const text = await res.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
}

export const api = {
    get: <T>(path: string) => request<T>(path, { method: 'GET' }),
    post: <T>(path: string, body?: unknown) =>
        request<T>(path, {
            method: 'POST',
            body: body === undefined ? undefined : JSON.stringify(body),
        }),
    patch: <T>(path: string, body?: unknown) =>
        request<T>(path, {
            method: 'PATCH',
            body: body === undefined ? undefined : JSON.stringify(body),
        }),
    del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export function apiErrorMessage(error: unknown, fallback: string): string {
    return error instanceof ApiClientError ? error.message : fallback;
}
