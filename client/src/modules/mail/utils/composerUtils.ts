import type { MessageFull } from '@/modules/mail/contracts/mail';
import { formatAddress } from '@/modules/mail/utils';

export type ComposeMode = 'new' | 'reply' | 'replyAll' | 'forward';

export interface ComposeContext {
    mode: ComposeMode;
    message: MessageFull;
}

export interface DraftAttachment {
    filename: string;
    contentType: string;
    contentBase64: string;
    size: number;
}

export interface InitialValues {
    to: string[];
    cc: string[];
    subject: string;
    text: string;
    inReplyTo: string | null;
}

export function prefixSubject(subject: string, prefix: 'Re' | 'Fwd'): string {
    const clean = subject.replace(/^(re|fwd|fw):\s*/i, '').trim();
    return `${prefix}: ${clean}`;
}

export function quoteBody(message: MessageFull): string {
    const original = message.text ?? '';
    const quoted = original
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
    const sender = message.from[0]
        ? formatAddress(message.from[0])
        : 'el remitente';
    const attribution = message.date
        ? `El ${new Date(message.date).toLocaleString()}, ${sender} escribió:`
        : `${sender} escribió:`;
    return `\n\n${attribution}\n${quoted}`;
}

export function buildInitial(context: ComposeContext | null): InitialValues {
    if (!context) {
        return { to: [], cc: [], subject: '', text: '', inReplyTo: null };
    }
    const { mode, message } = context;
    const replyTargets = (
        message.replyTo.length > 0 ? message.replyTo : message.from
    ).map((a) => a.address);

    if (mode === 'forward') {
        return {
            to: [],
            cc: [],
            subject: prefixSubject(message.subject, 'Fwd'),
            text: quoteBody(message),
            inReplyTo: message.messageId,
        };
    }

    const cc =
        mode === 'replyAll'
            ? message.cc
                    .map((a) => a.address)
                    .filter((addr) => !replyTargets.includes(addr))
            : [];
    return {
        to: replyTargets,
        cc,
        subject: prefixSubject(message.subject, 'Re'),
        text: quoteBody(message),
        inReplyTo: message.messageId,
    };
}

export function parseEmails(raw: string): string[] {
    return raw
        .split(/[,;\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);
}

/** Append the addresses parsed from `raw` to `existing`, removing duplicates. */
export function mergeEmails(existing: string[], raw: string): string[] {
    return Array.from(new Set([...existing, ...parseEmails(raw)]));
}

export function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            const comma = result.indexOf(',');
            resolve(comma >= 0 ? result.slice(comma + 1) : result);
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}
