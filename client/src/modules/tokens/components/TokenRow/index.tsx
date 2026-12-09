import Row from '@/shared/components/ui/Row';
import RowMenu, { RowAction } from '@/shared/components/ui/RowMenu';
import { Token } from '@/modules/tokens/contracts/token';
import { shortDate } from '@/shared/utils/format';
import { KeyRound, Pencil, Trash2 } from 'lucide-react';

interface TokenRowProps{
    token: Token;
    onOpen: () => void;
    onRemove: () => void;
}

const ACTIONS: RowAction[] = [
    { id: 'edit', label: 'Editar', icon: Pencil },
    { id: 'remove', label: 'Revocar', icon: Trash2, isDanger: true }
];

const TokenRow = ({ token, onOpen, onRemove }: TokenRowProps) => (
    <Row label={token.comment ?? `Token ${token.id}`} onOpen={onOpen} menu={<RowMenu label={`Acciones del token ${token.id}`} actions={ACTIONS} onAction={(id) => (id === 'edit' ? onOpen() : onRemove())} />}>
        <KeyRound className='size-4 shrink-0 text-muted' aria-hidden='true' />
        <span className='min-w-0 shrink-0 truncate text-sm text-foreground sm:max-w-72'>{token.comment === null || token.comment === '' ? 'Sin descripción' : token.comment}</span>
        <span className='hidden min-w-0 truncate font-mono text-xs text-muted md:inline'>{token.authorizedIps.length === 0 ? 'Cualquier IP' : token.authorizedIps.join(', ')}</span>
        <span className='ms-auto w-16 shrink-0 text-end text-xs tabular-nums text-muted'>{token.createdAt === null ? '' : shortDate(token.createdAt)}</span>
    </Row>
);

export default TokenRow;
