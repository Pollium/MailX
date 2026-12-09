import { AccountUnread, authRoutes } from '@/modules/auth/contracts/auth';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useQuery } from '@pollium/readable-react/query/useQuery';

const POLL_MS = 120_000;

const bySlot = (rows: AccountUnread[]): Map<number, number | null> => new Map(rows.map((row) => [row.slot, row.unread]));

export const useAccountUnread = (): Map<number, number | null> => {
    const isSeveral = useAuthStore((state) => state.accounts.length > 1);
    const { data } = useQuery(authRoutes.unread, isSeveral && {}, { pollMs: POLL_MS, select: ({ unread }) => bySlot(unread) });
    return data ?? new Map();
};
