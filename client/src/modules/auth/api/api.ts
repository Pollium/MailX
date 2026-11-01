import { alova } from '@/app/alova';
import { ACCOUNT_HEADER, NEW_ACCOUNT } from '@/modules/auth/contracts/auth';
import type {
    AccountsResponse,
    LoginResponse,
    SessionUser,
    SignInInput,
    UnreadResponse,
} from '@/modules/auth/contracts/auth';

const BASE = '/auth';

// Las peticiones del llavero (lista, login) no son de ninguna cuenta concreta.
const bundleHeaders = { [ACCOUNT_HEADER]: NEW_ACCOUNT };

export const authApi = {
    // Sin caché: tras cambiar la contraseña obligatoria se vuelve a pedir y debe
    // reflejar el mustChangePassword actual, no el de hace unos segundos.
    me: () => alova.Get<SessionUser>(`${BASE}/me`, { cacheFor: null }),
    // Iniciar sesión siempre abre una cuenta más (o vuelve a entrar en la misma
    // posición si esa cuenta ya estaba en el navegador).
    login: (body: SignInInput) =>
        alova.Post<LoginResponse>(`${BASE}/login`, body, { headers: bundleHeaders }),
    // Cierra la sesión en todas las cuentas del navegador.
    logout: () => alova.Post<void>(`${BASE}/logout`),
    accounts: () =>
        alova.Get<AccountsResponse>(`${BASE}/accounts`, { cacheFor: null, headers: bundleHeaders }),
    unread: () => alova.Get<UnreadResponse>(`${BASE}/accounts/unread`, { cacheFor: null }),
    // Cierra la sesión solo en esa cuenta.
    removeAccount: (slot: number) => alova.Delete<void>(`${BASE}/accounts/${slot}`),
};
