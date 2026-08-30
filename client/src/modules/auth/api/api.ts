import { alova } from '@/app/alova';
import type { SessionUser, SignInInput } from '@/modules/auth/contracts/auth';

const BASE = '/auth';

export const authApi = {
    me: () => alova.Get<SessionUser>(`${BASE}/me`),
    login: (body: SignInInput) => alova.Post<SessionUser>(`${BASE}/login`, body),
    logout: () => alova.Post<void>(`${BASE}/logout`),
};
