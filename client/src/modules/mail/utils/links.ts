const EXTERNAL = new Set(['http:', 'https:', 'tel:', 'sms:', 'ftp:']);

const scrollerOf = (element: HTMLElement): HTMLElement | null => {
    for(let node = element.parentElement; node !== null; node = node.parentElement){
        const { overflowY } = getComputedStyle(node);
        if((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node;
    }
    return null;
};

const decoded = (value: string): string => {
    try{
        return decodeURIComponent(value);
    }catch{
        return value;
    }
};

const scrollToAnchor = (frame: HTMLIFrameElement, document: Document, id: string) => {
    const target = document.getElementById(id) ?? document.getElementsByName(id)[0];
    const scroller = target === undefined || target === null ? null : scrollerOf(frame);
    if(target === undefined || target === null || scroller === null) return;
    const top = frame.getBoundingClientRect().top + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    scroller.scrollBy({ top, behavior: 'smooth' });
};

export const followLink = (frame: HTMLIFrameElement, document: Document, anchor: HTMLAnchorElement | HTMLAreaElement, onMailto: (href: string) => void) => {
    const raw = anchor.getAttribute('href')?.trim() ?? '';
    if(raw.startsWith('#')) return scrollToAnchor(frame, document, decoded(raw.slice(1)));

    let url: URL;
    try{
        url = new URL(anchor.href);
    }catch{
        return;
    }
    if(url.protocol === 'mailto:') return onMailto(url.href);
    if(EXTERNAL.has(url.protocol)) window.open(url.href, '_blank', 'noopener,noreferrer');
};
