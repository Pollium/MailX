// Error de API unificado. Adaptado a Mailu: además de `status` guarda el `code`
// simbólico y el mapa `fields` (errores por campo) que usa el backend.
export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly fields?: Record<string, string>;
    readonly body: unknown;

    constructor(
        status: number,
        message: string,
        code = 'UNKNOWN',
        fields?: Record<string, string>,
        body?: unknown,
        options?: ErrorOptions,
    ) {
        super(message, options);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.fields = fields;
        this.body = body;
    }

    get isNetworkError(): boolean {
        return this.status === 0;
    }
}
