import { AlertTriangle, CheckCircle2, CircleDashed, XCircle } from 'lucide-react';
import type { DnsCheckStatus } from '@/shared';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export const DNS_STATUS_META: Record<
    DnsCheckStatus,
    {
        label: string;
        badge: 'default' | 'secondary' | 'destructive' | 'outline';
        icon: typeof CheckCircle2;
        className: string;
    }
> = {
    ok: {
        label: 'OK',
        badge: 'default',
        icon: CheckCircle2,
        className:
            'border-transparent bg-emerald-600 text-white hover:bg-emerald-600/80',
    },
    mismatch: {
        label: 'No coincide',
        badge: 'outline',
        icon: AlertTriangle,
        className: 'border-amber-500 text-amber-600 dark:text-amber-400',
    },
    missing: {
        label: 'Ausente',
        badge: 'destructive',
        icon: XCircle,
        className: '',
    },
    error: {
        label: 'Error',
        badge: 'destructive',
        icon: XCircle,
        className: '',
    },
};

export function DnsStatusBadge({ status }: { status: DnsCheckStatus }) {
    const meta = DNS_STATUS_META[status];
    const Icon = meta.icon;
    return (
        <Badge variant={meta.badge} className={cn('gap-1', meta.className)}>
            <Icon className="h-3 w-3" />
            {meta.label}
        </Badge>
    );
}

export function DnsStatusDot({ status }: { status: DnsCheckStatus | undefined }) {
    if (!status) {
        return (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <CircleDashed className="h-3.5 w-3.5 animate-pulse" />
                <span className="text-xs">Comprobando…</span>
            </span>
        );
    }
    const meta = DNS_STATUS_META[status];
    const Icon = meta.icon;
    const color =
        status === 'ok'
            ? 'text-emerald-600'
            : status === 'mismatch'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-destructive';
    return (
        <span className={cn('inline-flex items-center gap-1.5', color)}>
            <Icon className="h-4 w-4" />
            <span className="text-xs font-medium">{meta.label}</span>
        </span>
    );
}
