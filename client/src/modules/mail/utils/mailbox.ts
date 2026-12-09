import { INBOX } from '@/modules/mail/utils/folders';

export interface MailboxView{
    folder: string;
    tag: string | null;
    search: string;
    page: number;
    open: number | null;
}

const WHOLE = /^\d+$/;

const wholeOf = (raw: string | null): number | null => raw !== null && WHOLE.test(raw) ? Number(raw) : null;

export const viewOf = (params: URLSearchParams): MailboxView => ({
    folder: params.get('folder') ?? INBOX,
    tag: params.get('tag'),
    search: params.get('q') ?? '',
    page: wholeOf(params.get('page')) ?? 0,
    open: wholeOf(params.get('open'))
});

export const searchOf = ({ folder = INBOX, tag = null, search = '', page = 0, open = null }: Partial<MailboxView>): string => {
    const params = new URLSearchParams();
    if(folder !== INBOX) params.set('folder', folder);
    if(tag !== null) params.set('tag', tag);
    if(search !== '') params.set('q', search);
    if(page > 0) params.set('page', String(page));
    if(open !== null) params.set('open', String(open));
    const text = params.toString();
    return text === '' ? '' : `?${text}`;
};
