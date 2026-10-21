import { alova } from '@/app/alova';
import type { SessionUser, SignInInput } from '@/modules/auth/contracts/auth';

const BASE = '/auth';

export const authApi = {
    // Sin caché: tras cambiar la contraseña obligatoria se vuelve a pedir y debe
    // reflejar el mustChangePassword actual, no el de hace unos segundos.
    me: () => alova.Get<SessionUser>(`${BASE}/me`, { cacheFor: null }),
    login: (body: SignInInput) => alova.Post<SessionUser>(`${BASE}/login`, body),
    logout: () => alova.Post<void>(`${BASE}/logout`),
};
