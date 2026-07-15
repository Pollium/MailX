import { AlertTriangle, CheckCircle2, CircleDashed, XCircle } from 'lucide-react';
import { Chip } from '@heroui/react';
import type { ComponentType } from 'react';
import type { DnsCheckStatus } from '@/modules/domains/contracts/domain';

type ChipColor = 'success' | 'warning' | 'danger' | 'default';

const DNS_STATUS_META: Record<
    DnsCheckStatus,
    { label: string; color: ChipColor; icon: ComponentType<{ className?: string }> }
> = {
    ok: { label: 'OK', color: 'success', icon: CheckCircle2 },
    mismatch: { label: 'No coincide', color: 'warning', icon: AlertTriangle },
    missing: { label: 'Ausente', color: 'danger', icon: XCircle },
    error: { label: 'Error', color: 'danger', icon: XCircle },
};

export function DnsStatusBadge({ status }: { status: DnsCheckStatus }) {
    const meta = DNS_STATUS_META[status];
    const Icon = meta.icon;
    return (
        <Chip color={meta.color} variant='soft'>
            <span className='inline-flex items-center gap-1'>
                <Icon className='size-3' />
                {meta.label}
            </span>
        </Chip>
    );
}

export function DnsStatusDot({ status }: { status: DnsCheckStatus | undefined }) {
    if (!status) {
        return (
            <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                <CircleDashed className='size-3.5 animate-pulse' />
                <span className='text-xs'>Comprobando…</span>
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
        <span className={`inline-flex items-center gap-1.5 ${color}`}>
            <Icon className='size-4' />
            <span className='text-xs font-medium'>{meta.label}</span>
        </span>
    );
}
