import { ScrollShadow } from '@heroui/react';
import { CopyButton } from '@/shared/components/ui/CopyButton';
import { parseZoneRecord } from '@/modules/domains/utils/dnsRecord';
import type { DnsCheckStatus } from '@/modules/domains/contracts/domain';

interface DnsRecordCardProps {
    record: string;
    domain: string;
    status?: DnsCheckStatus;
}

function RecordField({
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
        <div className='min-w-0 space-y-1'>
            <p className='text-[11px] font-medium uppercase tracking-wide text-muted-foreground'>
                {label}
            </p>
            <div className='flex items-center gap-1'>
                <ScrollShadow orientation='horizontal' hideScrollBar className='min-w-0 flex-1'>
                    <code
                        className={`block min-w-0 flex-1 rounded bg-muted-surface px-2 py-1 text-xs ${mono ? 'font-mono' : ''}`}
                    >
                        {value}
                    </code>
                </ScrollShadow>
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
            <div className={`rounded-md border p-3 ${border}`}>
                <ScrollShadow orientation='horizontal' hideScrollBar className='min-w-0 flex-1'>
                    <code className='block rounded bg-muted-surface px-2 py-1 text-xs'>
                        {record}
                    </code>
                </ScrollShadow>
            </div>
        );
    }

    return (
        <div className={`space-y-2 rounded-md border p-3 ${border}`}>
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-[auto_1fr]'>
                <RecordField label='Tipo' value={parsed.type} copyable={false} mono={false} />
                <RecordField label='Nombre / Host' value={parsed.host} />
            </div>
            <RecordField label='Valor' value={parsed.value} />
            {(parsed.priority !== null || parsed.ttl !== null) && (
                <div className='grid grid-cols-2 gap-3'>
                    {parsed.priority !== null && (
                        <RecordField
                            label='Prioridad'
                            value={String(parsed.priority)}
                            copyable={false}
                            mono={false}
                        />
                    )}
                    {parsed.ttl !== null && (
                        <RecordField
                            label='TTL'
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
