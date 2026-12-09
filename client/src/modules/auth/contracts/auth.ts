import { defineErrors } from '@pollium/readable-contracts/errors';
import { del, get, post } from '@pollium/readable-contracts/routing';
import { tags } from 'typia';

export type Role = 'global_admin' | 'domain_manager' | 'user';

export interface SessionUser{
    email: string;
    role: Role;
    managedDomains: string[];
    mustChangePassword?: boolean;
}

export interface OpenAccount{
    slot: number;
    email: string;
    expired: boolean;
    user: SessionUser | null;
}

export interface Accounts{
    accounts: OpenAccount[];
    max: number;
}

export interface AccountUnread{
    slot: number;
    unread: number | null;
}

export interface Unread{
    unread: AccountUnread[];
}

export interface SignInInput{
    email: string & tags.Format<'email'>;
    password: string & tags.MinLength<1>;
}

export type SignedIn = SessionUser & { slot?: number };

export const ACCOUNT_HEADER = 'X-Mailu-Account';
export const NEW_ACCOUNT = 'new';

export const hasPanelAccess = (user?: Pick<SessionUser, 'role'> | null): boolean =>
    user?.role === 'global_admin' || user?.role === 'domain_manager';

export const authRoutes = {
    login: post<SignInInput, SignedIn>('/auth/login'),
    logout: post<never>('/auth/logout'),
    accounts: get<Accounts>('/auth/accounts'),
    unread: get<Unread>('/auth/accounts/unread'),
    close: del('/auth/accounts/:slot')
};

export const AuthErrors = defineErrors({
    domain: 'Auth',
    causes: { WrongCredentials: 401 }
});

export const AccountErrors = defineErrors({
    domain: 'Account',
    causes: { TooMany: 409, NotOpen: 404, InvalidHeader: 400 }
});
