import HtmlBody from '@/modules/mail/components/HtmlBody';

interface MessageBodyProps{
    html: string | null;
    text: string | null;
    onMailto: (href: string) => void;
}

const MessageBody = ({ html, text, onMailto }: MessageBodyProps) => html === null
    ? <pre className='whitespace-pre-wrap break-words px-4 pb-5 font-sans text-base leading-relaxed text-foreground sm:px-5'>{text || '(mensaje vacío)'}</pre>
    : (
        <div className='px-2 pb-2 sm:px-3 sm:pb-3'>
            <div className='overflow-hidden rounded-lg'>
                <HtmlBody html={html} onMailto={onMailto} />
            </div>
        </div>
    );

export default MessageBody;
