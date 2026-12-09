import { mailRoutes } from '@/modules/mail/contracts/mail';
import { MailboxView } from '@/modules/mail/utils/mailbox';
import { useQuery } from '@pollium/readable-react/query/useQuery';

export const PAGE_SIZE = 50;

export const useThreads = ({ folder, page, search }: MailboxView) =>
    useQuery(mailRoutes.threads, { query: { folder, page, pageSize: PAGE_SIZE, search: search === '' ? undefined : search } });
