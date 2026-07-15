import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { api, ApiClientError } from '@/lib/api';

function makeResponse(
    body: unknown,
    init: { ok?: boolean; status?: number; statusText?: string; json?: boolean } = {},
): Response {
    const ok = init.ok ?? true;
    const status = init.status ?? (ok ? 200 : 400);
    const isJson = init.json ?? true;
    return {
        ok,
        status,
        statusText: init.statusText ?? '',
        json: async () => {
            if (!isJson) throw new SyntaxError('Unexpected end of JSON input');
            return body;
        },
        text: async () =>
            body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body),
    } as Response;
}

const fetchMock = vi.fn();

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('api request wrapper', () => {
    it('prefija /api y fija las cabeceras CSRF (X-Requested-With) y credenciales', async () => {
        fetchMock.mockResolvedValue(makeResponse({ ok: true }));

        await api.get('/auth/me');

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0]!;
        expect(url).toBe('/api/auth/me');
        expect(init.method).toBe('GET');
        expect(init.credentials).toBe('include');
        expect(init.headers['X-Requested-With']).toBe('XMLHttpRequest');
        expect(init.headers['Content-Type']).toBe('application/json');
    });

    it('serializa el body en POST como JSON', async () => {
        fetchMock.mockResolvedValue(makeResponse({ id: 1 }));

        const result = await api.post<{ id: number }>('/users', { email: 'a@b.c' });

        const [url, init] = fetchMock.mock.calls[0]!;
        expect(url).toBe('/api/users');
        expect(init.method).toBe('POST');
        expect(init.body).toBe(JSON.stringify({ email: 'a@b.c' }));
        expect(result).toEqual({ id: 1 });
    });

    it('no envía body cuando el POST no recibe payload', async () => {
        fetchMock.mockResolvedValue(makeResponse(undefined, { status: 201 }));

        await api.post('/send');

        const [, init] = fetchMock.mock.calls[0]!;
        expect(init.body).toBeUndefined();
    });

    it('parsea el cuerpo de error JSON en un ApiClientError tipado (status + fields)', async () => {
        fetchMock.mockResolvedValue(
            makeResponse(
                {
                    error: {
                        code: 'VALIDATION',
                        message: 'Datos inválidos',
                        fields: { email: 'Email inválido' },
                    },
                },
                { ok: false, status: 400 },
            ),
        );

        await expect(api.post('/users', {})).rejects.toMatchObject({
            name: 'ApiClientError',
            status: 400,
            message: 'Datos inválidos',
            fields: { email: 'Email inválido' },
        });
    });

    it('ante un error sin cuerpo JSON usa code UNKNOWN y conserva el status', async () => {
        fetchMock.mockResolvedValue(
            makeResponse(null, { ok: false, status: 500, statusText: 'Server Error', json: false }),
        );

        let caught: unknown;
        try {
            await api.get('/whatever');
        } catch (err) {
            caught = err;
        }

        expect(caught).toBeInstanceOf(ApiClientError);
        const error = caught as ApiClientError;
        expect(error.status).toBe(500);
        expect(error.message).toBe('Server Error');
        expect(error.fields).toBeUndefined();
    });

    it('devuelve undefined en 204 No Content sin leer el cuerpo', async () => {
        const res = makeResponse(undefined, { status: 204 });
        const textSpy = vi.spyOn(res, 'text');
        fetchMock.mockResolvedValue(res);

        const result = await api.del('/users/1');

        expect(result).toBeUndefined();
        expect(textSpy).not.toHaveBeenCalled();
    });

    it('devuelve undefined en 2xx con cuerpo vacío (p.ej. 201 sin JSON)', async () => {
        fetchMock.mockResolvedValue(makeResponse('', { status: 201 }));

        const result = await api.post('/folders', { name: 'x' });

        expect(result).toBeUndefined();
    });
});
