import { MessageFull } from '@/modules/mail/contracts/mail';
import { formatAddress, replyTargetsOf } from '@/modules/mail/utils/address';

export type ReplyMode = 'reply' | 'replyAll' | 'forward';

export interface Draft{
    to: string[];
    cc: string[];
    bcc: string[];
    subject: string;
    text: string;
    inReplyTo: string | null;
}

export type ComposeContext =
    | { mode: ReplyMode; message: MessageFull; text?: string }
    | { mode: 'new'; draft: Partial<Draft> };

export const EMPTY_DRAFT: Draft = { to: [], cc: [], bcc: [], subject: '', text: '', inReplyTo: null };

export const prefixSubject = (subject: string, prefix: 'Re' | 'Fwd'): string =>
    `${prefix}: ${subject.replace(/^(re|fwd|fw):\s*/i, '').trim()}`;

const textOfHtml = (html: string): string => {
    const document = new DOMParser().parseFromString(html, 'text/html');
    document.querySelectorAll('style, script, head').forEach((element) => element.remove());
    return (document.body.textContent ?? '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
};

export const quoteOf = (message: MessageFull): string => {
    const original = message.text ?? (message.html === null ? '' : textOfHtml(message.html));
    const quoted = original.split('\n').map((line) => `> ${line}`).join('\n');
    const sender = message.from[0] === undefined ? 'el remitente' : formatAddress(message.from[0]);
    const attribution = message.date === null ? `${sender} escribió:` : `El ${new Date(message.date).toLocaleString()}, ${sender} escribió:`;
    return `\n\n${attribution}\n${quoted}`;
};

const othersOf = (message: MessageFull, targets: string[], self: string): string[] => [
    ...new Set([...message.to, ...message.cc].map((address) => address.address).filter((address) => !targets.includes(address) && address.toLowerCase() !== self))
];

export const draftOf = (context: ComposeContext | null, selfEmail = ''): Draft => {
    if(context === null) return EMPTY_DRAFT;
    if(context.mode === 'new') return { ...EMPTY_DRAFT, ...context.draft };

    const { mode, message, text = '' } = context;
    if(mode === 'forward') return { ...EMPTY_DRAFT, subject: prefixSubject(message.subject, 'Fwd'), text: `${text}${quoteOf(message)}` };

    const to = replyTargetsOf(message);
    return {
        ...EMPTY_DRAFT,
        to,
        cc: mode === 'replyAll' ? othersOf(message, to, selfEmail.toLowerCase()) : [],
        subject: prefixSubject(message.subject, 'Re'),
        text: `${text}${quoteOf(message)}`,
        inReplyTo: message.messageId
    };
};

export const parseEmails = (raw: string): string[] => raw.split(/[,;\s]+/).map((part) => part.trim()).filter(Boolean);

export const mergeEmails = (existing: string[], raw: string): string[] => [...new Set([...existing, ...parseEmails(raw)])];

const decoded = (value: string): string => {
    try{
        return decodeURIComponent(value);
    }catch{
        return value;
    }
};

const paramsOf = (query: string): Map<string, string> => new Map(query.split('&').filter(Boolean).map((pair) => {
    const equals = pair.indexOf('=');
    return equals < 0 ? [decoded(pair).toLowerCase(), ''] : [decoded(pair.slice(0, equals)).toLowerCase(), decoded(pair.slice(equals + 1))];
}));

export const parseMailto = (href: string): Partial<Draft> => {
    const rest = href.replace(/^mailto:/i, '');
    const mark = rest.indexOf('?');
    const params = paramsOf(mark < 0 ? '' : rest.slice(mark + 1));
    return {
        to: mergeEmails(parseEmails(decoded(mark < 0 ? rest : rest.slice(0, mark))), params.get('to') ?? ''),
        cc: parseEmails(params.get('cc') ?? ''),
        subject: params.get('subject') ?? '',
        text: params.get('body') ?? ''
    };
};

export const base64Of = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
        const result = String(reader.result);
        resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(file);
});
