import { useCallback, useEffect, useRef, useState } from 'react';

// Protocolos que se abren fuera del iframe. Cualquier otro (javascript:, data:,
// file:, blob:…) se ignora: el HTML del correo no es de confianza.
const EXTERNAL_PROTOCOLS = new Set(['http:', 'https:', 'tel:', 'sms:', 'ftp:']);

// El iframe crece con su contenido y no tiene scroll propio: quien se desplaza es
// el contenedor del lector, al que no llega el scrollIntoView del documento interno.
const scrollParent = (el: HTMLElement): HTMLElement | null => {
    for (let node = el.parentElement; node; node = node.parentElement) {
        const { overflowY } = getComputedStyle(node);
        if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
            return node;
        }
    }
    return null;
};

// Un correo HTML es un documento completo: sus enlaces navegarían el propio
// iframe. Se intercepta el clic (el iframe es same-origin, sin scripts) y:
//  - #ancla  -> scroll hasta el destino dentro del correo.
//  - mailto: -> redactor de la app (onMailto) en vez del cliente del sistema.
//  - http(s) -> pestaña nueva del navegador, sin opener ni referrer.
const handleLink = (
    iframe: HTMLIFrameElement,
    doc: Document,
    anchor: HTMLAnchorElement | HTMLAreaElement,
    onMailto?: (href: string) => void,
) => {
    const raw = anchor.getAttribute('href')?.trim() ?? '';

    if (raw.startsWith('#')) {
        let id = raw.slice(1);
        try {
            id = decodeURIComponent(id);
        } catch {
            // Fragmento mal codificado: se busca tal cual.
        }
        const target = doc.getElementById(id) ?? doc.getElementsByName(id)[0];
        const scroller = target ? scrollParent(iframe) : null;
        if (target && scroller) {
            const top =
                iframe.getBoundingClientRect().top +
                target.getBoundingClientRect().top -
                scroller.getBoundingClientRect().top;
            // Ajustes > Apariencia puede desactivar las animaciones (data-animations).
            const animate = document.documentElement.dataset.animations !== 'off';
            scroller.scrollBy({ top, behavior: animate ? 'smooth' : 'auto' });
        }
        return;
    }

    let url: URL;
    try {
        url = new URL(anchor.href);
    } catch {
        return;
    }

    if (url.protocol === 'mailto:') {
        if (onMailto) onMailto(url.href);
        else window.location.assign(url.href);
        return;
    }

    if (EXTERNAL_PROTOCOLS.has(url.protocol)) {
        window.open(url.href, '_blank', 'noopener,noreferrer');
    }
};

export function MessageBody({
    html,
    text,
    onMailto,
}: {
    html: string | null;
    text: string | null;
    onMailto?: (href: string) => void;
}) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [height, setHeight] = useState(200);
    const onMailtoRef = useRef(onMailto);
    useEffect(() => {
        onMailtoRef.current = onMailto;
    });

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

        let detach: (() => void) | null = null;

        const onLoad = () => {
            detach?.();
            const doc = iframe.contentDocument;
            if (!doc) return;
            measure();

            // Fallback nativo (clic con el ratón central, menú contextual…): que los
            // enlaces apunten a una pestaña nueva y no entreguen window.opener.
            doc.querySelectorAll<HTMLAnchorElement | HTMLAreaElement>('a[href], area[href]').forEach((a) => {
                if (a.getAttribute('href')?.trim().startsWith('#')) return;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
            });

            const onClick = (e: MouseEvent) => {
                // Solo botón principal y central; el derecho abre el menú contextual.
                if (e.button !== 0 && e.button !== 1) return;
                // Los nodos del iframe son de otro realm: instanceof Element falla.
                const el = e.target as Element | null;
                const anchor = el?.closest?.('a[href], area[href]') as HTMLAnchorElement | HTMLAreaElement | null;
                if (!anchor) return;
                e.preventDefault();
                handleLink(iframe, doc, anchor, onMailtoRef.current);
            };

            let observer: ResizeObserver | null = null;
            if (doc.body && 'ResizeObserver' in window) {
                observer = new ResizeObserver(() => measure());
                observer.observe(doc.body);
            }
            doc.querySelectorAll('img').forEach((img) => {
                if (!img.complete) img.addEventListener('load', measure, { once: true });
            });

            doc.addEventListener('click', onClick);
            doc.addEventListener('auxclick', onClick);
            detach = () => {
                doc.removeEventListener('click', onClick);
                doc.removeEventListener('auxclick', onClick);
                observer?.disconnect();
            };
        };

        iframe.addEventListener('load', onLoad);
        if (iframe.contentDocument?.readyState === 'complete') onLoad();
        return () => {
            iframe.removeEventListener('load', onLoad);
            detach?.();
        };
    }, [html, measure]);

    if (html) {
        return (
            <iframe
                ref={iframeRef}
                // Sin allow-scripts ni allow-forms. allow-popups(-to-escape-sandbox) solo
                // para que los enlaces target=_blank abran una pestaña normal.
                sandbox='allow-same-origin allow-popups allow-popups-to-escape-sandbox'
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
