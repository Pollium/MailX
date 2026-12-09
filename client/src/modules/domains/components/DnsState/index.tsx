import Status, { Tone } from '@/shared/components/ui/Status';
import { DnsCheckStatus } from '@/modules/domains/contracts/domain';

const STATES: Record<DnsCheckStatus, { tone: Tone; label: string }> = {
    ok: { tone: 'success', label: 'DNS correcto' },
    mismatch: { tone: 'warning', label: 'DNS no coincide' },
    missing: { tone: 'danger', label: 'Faltan registros' },
    error: { tone: 'danger', label: 'DNS sin respuesta' }
};

const DnsState = ({ status }: { status: DnsCheckStatus | undefined }) => {
    if(status === undefined) return <Status tone='neutral' label='Comprobando DNS' />;

    return <Status {...STATES[status]} />;
};

export default DnsState;
