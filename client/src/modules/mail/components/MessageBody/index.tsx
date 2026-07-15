import { useCallback, useEffect, useRef, useState } from 'react';

export function MessageBody({
    html,
    text,
}: {
    html: string | null;
    text: string | null;
}) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [height, setHeight] = useState(200);

    const measure = useCallback(() => {
        const iframe = iframeRef.current;
        const doc = iframe?.contentDocument;
        if (!doc?.body) return;
        const next = Math.max(doc.body.scrollHeight, doc.body.offsetHeight);
        if (next > 0) setHeight(next + 16);
    }, []);

    useEffect(() => {
        if (!html) return;
        const iframe = iframeRef.current;
        if (!iframe) return;

        let observer: ResizeObserver | null = null;
        const onLoad = () => {
            measure();
            const doc = iframe.contentDocument;
            if (doc?.body && 'ResizeObserver' in window) {
                observer = new ResizeObserver(() => measure());
                observer.observe(doc.body);
            }
            doc?.querySelectorAll('img').forEach((img) => {
                if (!img.complete) img.addEventListener('load', measure, { once: true });
            });
        };

        iframe.addEventListener('load', onLoad);
        if (iframe.contentDocument?.readyState === 'complete') onLoad();
        return () => {
            iframe.removeEventListener('load', onLoad);
            observer?.disconnect();
        };
    }, [html, measure]);

    if (html) {
        return (
            <iframe
                ref={iframeRef}
                sandbox='allow-same-origin'
                srcDoc={html}
                title='Contenido del mensaje'
                className='w-full border-0 bg-white'
                style={{ height, minHeight: 200 }}
            />
        );
    }

    return (
        <pre className='whitespace-pre-wrap break-words px-6 py-5 font-sans text-sm leading-relaxed text-foreground'>
            {text || '(mensaje vacío)'}
        </pre>
    );
}
