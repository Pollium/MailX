import { followLink } from '@/modules/mail/utils/links';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

interface HtmlBodyProps{
    html: string;
    onMailto: (href: string) => void;
}

const MIN_HEIGHT = 48;
const LINKS = 'a[href], area[href]';
const FIT = 'html,body{height:auto!important;min-height:0!important}html{overflow-y:hidden!important}';

const heightOf = (document: Document): number => {
    const root = document.documentElement;
    const scrollbar = Math.max(0, (document.defaultView?.innerHeight ?? 0) - root.clientHeight);
    return Math.max(MIN_HEIGHT, Math.ceil(root.getBoundingClientRect().height) + scrollbar);
};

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
            if(document?.documentElement == null) return;

            const fit = document.createElement('style');
            fit.textContent = FIT;
            document.head.append(fit);

            const measure = () => setHeight(heightOf(document));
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
            const observer = new ResizeObserver(measure);
            observer.observe(document.documentElement);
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
