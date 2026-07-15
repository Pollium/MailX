export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

// Mailu NO envuelve las respuestas en { data: ... }: devuelve el JSON directo.
// Los errores llegan con esta forma (ver spa/api.py `AppError`).
export interface ApiErrorBody {
    error: {
        code: string;
        message: string;
        fields?: Record<string, string>;
    };
}
