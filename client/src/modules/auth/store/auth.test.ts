import { beforeEach, describe, expect, it } from 'vitest';
import { nextLiveSlot, useAuthStore } from '@/modules/auth/store/auth';
import type { OpenAccount, Role } from '@/modules/auth/contracts/auth';

const acct = (slot: number, email: string, expired = false, role: Role = 'user'): OpenAccount => ({
    slot,
    email,
    expired,
    user: expired ? null : { email, role, managedDomains: [] },
});

const ana = acct(0, 'ana@example.com', false, 'global_admin');
const bea = acct(1, 'bea@example.com');
const cris = acct(3, 'cris@example.com');

describe('nextLiveSlot', () => {
    const list = [ana, acct(1, 'bea@example.com', true), cris];

    it('skips expired accounts and wraps around', () => {
        expect(nextLiveSlot(list, 0)).toBe(3);
        expect(nextLiveSlot(list, 3)).toBe(0);
        expect(nextLiveSlot(list, 0, -1)).toBe(3);
        expect(nextLiveSlot(list, 3, -1)).toBe(0);
    });

    it('starts from the first live account and returns null when none is left', () => {
        expect(nextLiveSlot(list, null)).toBe(0);
        expect(nextLiveSlot([acct(2, 'x@example.com', true)], null)).toBeNull();
    });
});

describe('useAuthStore', () => {
    beforeEach(() => {
        sessionStorage.clear();
        useAuthStore.getState().clearSession();
    });

    it('activates the preferred account and exposes its user', () => {
        useAuthStore.getState().setAccounts([ana, bea], 5, 1);
        const s = useAuthStore.getState();
        expect(s.activeSlot).toBe(1);
        expect(s.user?.email).toBe('bea@example.com');
        expect(s.status).toBe('authenticated');
        expect(sessionStorage.getItem('mailu.account')).toBe('1');
    });

    it('keeps the account remembered by this tab after a reload', () => {
        sessionStorage.setItem('mailu.account', '3');
        useAuthStore.getState().setAccounts([ana, bea, cris], 5);
        expect(useAuthStore.getState().activeSlot).toBe(3);
    });

    it('ignores a preferred account whose session expired', () => {
        useAuthStore.getState().setAccounts([ana, acct(1, 'bea@example.com', true)], 5, 1);
        expect(useAuthStore.getState().activeSlot).toBe(0);
    });

    it('is signed out when every account expired, but keeps them listed', () => {
        useAuthStore.getState().setAccounts([acct(0, 'ana@example.com', true)], 5);
        const s = useAuthStore.getState();
        expect(s.status).toBe('unauthenticated');
        expect(s.user).toBeNull();
        expect(s.accounts).toHaveLength(1);
    });

    it('refuses to activate an expired or unknown account', () => {
        useAuthStore.getState().setAccounts([ana, acct(1, 'bea@example.com', true)], 5);
        expect(useAuthStore.getState().activate(1)).toBe(false);
        expect(useAuthStore.getState().activate(4)).toBe(false);
        expect(useAuthStore.getState().activeSlot).toBe(0);
    });

    it('expiring another account leaves the active one alone', () => {
        useAuthStore.getState().setAccounts([ana, bea], 5, 0);
        expect(useAuthStore.getState().markExpired(1)).toBe(0);
        const s = useAuthStore.getState();
        expect(s.activeSlot).toBe(0);
        expect(s.accounts.find((a) => a.slot === 1)?.expired).toBe(true);
    });

    it('expiring the active account moves to the next live one', () => {
        useAuthStore.getState().setAccounts([ana, bea, cris], 5, 1);
        expect(useAuthStore.getState().markExpired(1)).toBe(3);
        expect(useAuthStore.getState().user?.email).toBe('cris@example.com');
    });

    it('expiring the last live account signs out', () => {
        useAuthStore.getState().setAccounts([ana], 5);
        expect(useAuthStore.getState().markExpired(0)).toBeNull();
        expect(useAuthStore.getState().status).toBe('unauthenticated');
    });
});
