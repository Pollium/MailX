import HtmlBody from '@/modules/mail/components/HtmlBody';

interface MessageBodyProps{
    html: string | null;
    text: string | null;
    onMailto: (href: string) => void;
}

const MessageBody = ({ html, text, onMailto }: MessageBodyProps) => html === null
    ? <pre className='whitespace-pre-wrap break-words px-4 pb-4 font-sans text-sm leading-relaxed text-foreground'>{text || '(mensaje vacío)'}</pre>
    : <HtmlBody html={html} onMailto={onMailto} />;

export default MessageBody;
