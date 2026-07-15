import { alova } from '@/app/alova';
import type { Manager, CreateManagerInput } from '@/modules/managers/contracts/manager';

const base = (domain: string) => `/domains/${encodeURIComponent(domain)}/managers`;

export const managerApi = {
    list: (domain: string) => alova.Get<Manager[]>(base(domain)),
    add: (domain: string, input: CreateManagerInput) => alova.Post<void>(base(domain), input),
    remove: (domain: string, email: string) =>
        alova.Delete<void>(`${base(domain)}/${encodeURIComponent(email)}`),
};
