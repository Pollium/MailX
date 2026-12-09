import CopyButton from '@/shared/components/ui/CopyButton';
import Status, { Tone } from '@/shared/components/ui/Status';
import { DnsCheckItem, DnsCheckStatus } from '@/modules/domains/contracts/domain';

const STATES: Record<DnsCheckStatus, { tone: Tone; label: string }> = {
    ok: { tone: 'success', label: 'Correcto' },
    mismatch: { tone: 'warning', label: 'No coincide' },
    missing: { tone: 'danger', label: 'Falta' },
    error: { tone: 'danger', label: 'Sin respuesta' }
};

const DnsCheckLine = ({ item }: { item: DnsCheckItem }) => (
    <div className='flex flex-col gap-1 border-b border-line px-4 py-2.5 last:border-b-0'>
        <div className='flex items-center gap-3'>
            <span className='w-12 shrink-0 font-mono text-xs text-muted'>{item.label}</span>
            <span className='min-w-0 flex-1 truncate font-mono text-xs' title={item.expected ?? undefined}>{item.expected ?? '—'}</span>
            <Status {...STATES[item.status]} />
            {item.expected === null ? null : <CopyButton value={item.expected} label='Copiar el valor esperado' />}
        </div>
        {item.status !== 'ok' && item.found !== null ? <p className='ps-15 font-mono text-xs text-faint'>Publicado: {item.found}</p> : null}
    </div>
);

export default DnsCheckLine;
