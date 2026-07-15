import { alova } from '@/app/alova';
import type { RequestBody } from 'alova';
import type {
    MySettings,
    UpdateMySettingsInput,
    ChangePasswordInput,
} from '@/modules/settings/contracts/settings';

// Methods que replican exactamente los endpoints de features/settings/api.ts:
//  - GET   /me            -> ajustes del usuario actual
//  - PATCH /me            -> actualización parcial de ajustes
//  - POST  /me/password   -> cambio de contraseña
export const settingsApi = {
    me: () => alova.Get<MySettings>('/me'),
    update: (input: UpdateMySettingsInput) =>
        alova.Patch<void>('/me', input as unknown as RequestBody),
    changePassword: (input: ChangePasswordInput) =>
        alova.Post<void>('/me/password', input as unknown as RequestBody),
};
