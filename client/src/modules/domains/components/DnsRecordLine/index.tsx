import CopyButton from '@/shared/components/ui/CopyButton';
import { parseZoneRecord } from '@/modules/domains/utils/dnsRecord';

interface DnsRecordLineProps{
    record: string;
    domain: string;
}

const DnsRecordLine = ({ record, domain }: DnsRecordLineProps) => {
    const parsed = parseZoneRecord(record, domain);
    const value = parsed?.value ?? record;

    return (
        <div className='flex min-h-10 items-center gap-3 border-b border-line px-4 py-1.5 last:border-b-0'>
            <span className='w-12 shrink-0 font-mono text-xs text-muted'>{parsed?.type ?? '—'}</span>
            <span className='hidden w-36 shrink-0 truncate font-mono text-xs sm:inline' title={parsed?.fqdn}>{parsed?.host ?? ''}</span>
            <span className='min-w-0 flex-1 truncate font-mono text-xs text-muted' title={value}>{value}</span>
            {parsed?.priority === null || parsed === null ? null : <span className='shrink-0 text-xs tabular-nums text-faint'>{parsed.priority}</span>}
            <CopyButton value={value} label='Copiar valor' />
        </div>
    );
};

export default DnsRecordLine;
