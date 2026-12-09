const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
const STEP = 1024;
const SHORT: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
const FULL: Intl.DateTimeFormatOptions = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
const MINUTE = 60_000;
const RELATIVE: [Intl.RelativeTimeFormatUnit, number][] = [['minute', 60], ['hour', 24], ['day', 7]];
const relative = new Intl.RelativeTimeFormat([], { numeric: 'auto', style: 'short' });

const dateOf = (iso: string | null): Date | null => {
    if(iso === null || iso === '') return null;
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? null : date;
};

export const formatBytes = (bytes: number, { zeroAs = '0 B' }: { zeroAs?: string } = {}): string => {
    if(bytes <= 0) return zeroAs;
    const unit = Math.min(Math.floor(Math.log(bytes) / Math.log(STEP)), UNITS.length - 1);
    const value = bytes / STEP ** unit;
    return `${value.toFixed(value < 10 && unit > 0 ? 1 : 0)} ${UNITS[unit]}`;
};

export const shortDate = (iso: string | null): string => {
    const date = dateOf(iso);
    if(date === null) return '';
    const now = new Date();
    if(date.toDateString() === now.toDateString()) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString([], date.getFullYear() === now.getFullYear() ? SHORT : { ...SHORT, year: 'numeric' });
};

export const fullDate = (iso: string | null): string => dateOf(iso)?.toLocaleString([], FULL) ?? '';

export const timeAgo = (iso: string | null, now = Date.now()): string => {
    const date = dateOf(iso);
    if(date === null) return '';
    let value = (now - date.getTime()) / MINUTE;
    if(value < 1) return relative.format(0, 'minute');
    for(const [unit, size] of RELATIVE){
        if(value < size) return relative.format(-Math.floor(value), unit);
        value /= size;
    }
    return '';
};
