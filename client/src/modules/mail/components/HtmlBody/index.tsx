import { followLink } from '@/modules/mail/utils/links';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

interface HtmlBodyProps{
    html: string;
    onMailto: (href: string) => void;
}

const MIN_HEIGHT = 120;
const SLACK = 16;
const LINKS = 'a[href], area[href]';

const HtmlBody = ({ html, onMailto }: HtmlBodyProps) => {
    const frame = useRef<HTMLIFrameElement>(null);
    const [height, setHeight] = useState(MIN_HEIGHT);
    const mailto = useEffectEvent(onMailto);

    useEffect(() => {
        const iframe = frame.current;
        if(iframe === null) return;
        let detach = () => {};

        const attach = () => {
            detach();
            const document = iframe.contentDocument;
            if(document?.body == null) return;

            const measure = () => setHeight(Math.max(MIN_HEIGHT, document.body.scrollHeight + SLACK));
            const onClick = (event: MouseEvent) => {
                if(event.button !== 0 && event.button !== 1) return;
                const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement | HTMLAreaElement>(LINKS);
                if(anchor == null) return;
                event.preventDefault();
                followLink(iframe, document, anchor, mailto);
            };

            document.querySelectorAll<HTMLAnchorElement | HTMLAreaElement>(LINKS).forEach((anchor) => {
                if(anchor.getAttribute('href')?.trim().startsWith('#')) return;
                anchor.target = '_blank';
                anchor.rel = 'noopener noreferrer';
            });
            document.querySelectorAll('img').forEach((image) => {
                if(!image.complete) image.addEventListener('load', measure, { once: true });
            });
            const observer = new ResizeObserver(measure);
            observer.observe(document.body);
            document.addEventListener('click', onClick);
            document.addEventListener('auxclick', onClick);
            measure();

            detach = () => {
                observer.disconnect();
                document.removeEventListener('click', onClick);
                document.removeEventListener('auxclick', onClick);
            };
        };

        iframe.addEventListener('load', attach);
        if(iframe.contentDocument?.readyState === 'complete') attach();

        return () => {
            iframe.removeEventListener('load', attach);
            detach();
        };
    }, [html]);

    return (
        <iframe
            ref={frame}
            sandbox='allow-same-origin allow-popups allow-popups-to-escape-sandbox'
            srcDoc={html}
            title='Contenido del mensaje'
            className='block w-full border-0 bg-white'
            style={{ height }}
        />
    );
};

export default HtmlBody;
