// Base de la API. Mailu sirve el backend bajo rutas relativas `/api`
// (ver el antiguo lib/api.ts). Se puede sobreescribir con VITE_API_URL.
export const env = {
    apiUrl: import.meta.env.VITE_API_URL ?? '/api',
} as const;
