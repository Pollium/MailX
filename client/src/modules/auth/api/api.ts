import { alova } from '@/app/alova';
import type { LoginInput, SessionUser } from '@/modules/auth/contracts/auth';

const BASE = '/auth';

export const authApi = {
    me: () => alova.Get<SessionUser>(`${BASE}/me`),
    login: (body: LoginInput) => alova.Post<SessionUser>(`${BASE}/login`, body),
    logout: () => alova.Post<void>(`${BASE}/logout`),
};
