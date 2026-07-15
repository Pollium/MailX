import type { DnsCheckStatus } from '@/shared';

import { cn } from '@/lib/utils';
import { parseZoneRecord } from '@/lib/dns-record';
import { CopyButton } from '@/components/ui/CopyButton';

interface DnsRecordCardProps {
    record: string;
    domain: string;
    status?: DnsCheckStatus;
}

function Field({
    label,
    value,
    copyable = true,
    mono = true,
}: {
    label: string;
    value: string;
    copyable?: boolean;
    mono?: boolean;
}) {
    return (
        <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {label}
            </p>
            <div className="flex items-center gap-1">
                <code
                    className={cn(
                        'block min-w-0 flex-1 overflow-x-auto rounded bg-muted px-2 py-1 text-xs',
                        mono && 'font-mono',
                    )}
                >
                    {value}
                </code>
                {copyable && <CopyButton value={value} label={`Copiar ${label}`} />}
            </div>
        </div>
    );
}

const STATUS_BORDER: Record<DnsCheckStatus, string> = {
    ok: 'border-emerald-500/40',
    mismatch: 'border-amber-500/60',
    missing: 'border-destructive/60',
    error: 'border-destructive/60',
};

export function DnsRecordCard({ record, domain, status }: DnsRecordCardProps) {
    const parsed = parseZoneRecord(record, domain);
    const border = status ? STATUS_BORDER[status] : 'border-border';

    if (!parsed) {
        return (
            <div className={cn('rounded-md border p-3', border)}>
                <code className="block overflow-x-auto rounded bg-muted px-2 py-1 text-xs">
                    {record}
                </code>
            </div>
        );
    }

    return (
        <div className={cn('space-y-2 rounded-md border p-3', border)}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[auto_1fr]">
                <Field label="Tipo" value={parsed.type} copyable={false} mono={false} />
                <Field label="Nombre / Host" value={parsed.host} />
            </div>
            <Field label="Valor" value={parsed.value} />
            {(parsed.priority !== null || parsed.ttl !== null) && (
                <div className="grid grid-cols-2 gap-3">
                    {parsed.priority !== null && (
                        <Field
                            label="Prioridad"
                            value={String(parsed.priority)}
                            copyable={false}
                            mono={false}
                        />
                    )}
                    {parsed.ttl !== null && (
                        <Field
                            label="TTL"
                            value={String(parsed.ttl)}
                            copyable={false}
                            mono={false}
                        />
                    )}
                </div>
            )}
        </div>
    );
}
