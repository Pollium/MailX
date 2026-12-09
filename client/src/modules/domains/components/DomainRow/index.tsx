import DnsState from '@/modules/domains/components/DnsState';
import Pill from '@/shared/components/ui/Pill';
import Row from '@/shared/components/ui/Row';
import RowMenu, { RowAction } from '@/shared/components/ui/RowMenu';
import { DnsCheckStatus, Domain } from '@/modules/domains/contracts/domain';
import { Pencil, Trash2 } from 'lucide-react';

interface DomainRowProps{
    domain: Domain;
    status: DnsCheckStatus | undefined;
    onOpen: () => void;
    onEdit: () => void;
    onRemove: () => void;
}

const ACTIONS: RowAction[] = [
    { id: 'edit', label: 'Editar', icon: Pencil },
    { id: 'remove', label: 'Borrar', icon: Trash2, isDanger: true }
];

const DomainRow = ({ domain, status, onOpen, onEdit, onRemove }: DomainRowProps) => (
    <Row label={domain.name} onOpen={onOpen} menu={<RowMenu label={`Acciones de ${domain.name}`} actions={ACTIONS} onAction={(id) => (id === 'edit' ? onEdit() : onRemove())} />}>
        <span className='truncate text-sm text-foreground'>{domain.name}</span>
        {domain.comment === null ? null : <span className='hidden truncate text-sm text-muted md:inline'>{domain.comment}</span>}
        <span className='ms-auto flex shrink-0 items-center gap-3'>
            {domain.signupEnabled ? <span className='hidden sm:inline-flex'><Pill>Registro abierto</Pill></span> : null}
            <DnsState status={status} />
        </span>
    </Row>
);

export default DomainRow;
