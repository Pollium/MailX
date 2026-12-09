import type { MessageFull } from '@/modules/mail-legacy/contracts/mail';
import { formatAddress } from '@/modules/mail-legacy/utils';

export type ComposeMode = 'new' | 'reply' | 'replyAll' | 'forward';

// Valores precargados de un mensaje nuevo (p. ej. un enlace mailto: del correo).
export type ComposeDraft = Partial<Pick<InitialValues, 'to' | 'cc' | 'subject' | 'text'>>;

export type ComposeContext =
    | { mode: Exclude<ComposeMode, 'new'>; message: MessageFull }
    | { mode: 'new'; draft: ComposeDraft };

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

// Texto plano de un cuerpo HTML para citarlo (DOMParser no ejecuta scripts ni
// carga recursos). <style> dentro del body aparecería como texto.
const htmlToText = (html: string): string => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('style, script, head').forEach((el) => el.remove());
    return (doc.body.textContent ?? '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
};

export function quoteBody(message: MessageFull): string {
    // Correos solo-HTML: sin esto la cita quedaba vacía.
    const original = message.text ?? (message.html ? htmlToText(message.html) : '');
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

export function buildInitial(
    context: ComposeContext | null,
    selfEmail?: string,
): InitialValues {
    if (!context) {
        return { to: [], cc: [], subject: '', text: '', inReplyTo: null };
    }
    if (context.mode === 'new') {
        const { draft } = context;
        return {
            to: draft.to ?? [],
            cc: draft.cc ?? [],
            subject: draft.subject ?? '',
            text: draft.text ?? '',
            inReplyTo: null,
        };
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
            // Un reenvío es un hilo nuevo para el destinatario, no una respuesta.
            inReplyTo: null,
        };
    }

    // Responder a todos: los demás destinatarios (To + Cc) van en copia, sin
    // repetir a quien ya va en Para ni incluirse uno mismo.
    const self = selfEmail?.toLowerCase();
    const cc =
        mode === 'replyAll'
            ? Array.from(
                    new Set(
                        [...message.to, ...message.cc]
                            .map((a) => a.address)
                            .filter(
                                (addr) =>
                                    !replyTargets.includes(addr) &&
                                    addr.toLowerCase() !== self,
                            ),
                    ),
                )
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

const decode = (value: string): string => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

/**
 * mailto:a@x.com,b@y.com?cc=c@z.com&subject=Hola&body=… (RFC 6068). Se parsea a
 * mano: URLSearchParams convierte «+» en espacio y en mailto es un «+» literal.
 */
export function parseMailto(href: string): ComposeDraft {
    const rest = href.replace(/^mailto:/i, '');
    const qs = rest.indexOf('?');
    const target = qs < 0 ? rest : rest.slice(0, qs);
    const query = qs < 0 ? '' : rest.slice(qs + 1);
    const params = new Map<string, string>();
    for (const pair of query.split('&')) {
        if (!pair) continue;
        const eq = pair.indexOf('=');
        const key = decode(eq < 0 ? pair : pair.slice(0, eq)).toLowerCase();
        params.set(key, decode(eq < 0 ? '' : pair.slice(eq + 1)));
    }
    return {
        to: mergeEmails(parseEmails(decode(target)), params.get('to') ?? ''),
        cc: parseEmails(params.get('cc') ?? ''),
        subject: params.get('subject') ?? '',
        text: params.get('body') ?? '',
    };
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
