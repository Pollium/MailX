import TokenDialog from '@/modules/tokens/components/TokenDialog';
import TokenRow from '@/modules/tokens/components/TokenRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Band from '@/shared/components/ui/Band';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { tokenCopy } from '@/modules/tokens/i18n/errors';
import { Token, tokenRoutes } from '@/modules/tokens/contracts/token';
import { notify } from '@/shared/services/toast';
import { groupBy } from '@/shared/utils/group';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { KeyRound, Plus } from 'lucide-react';
import { useState } from 'react';

type Editing = { token: Token | null } | null;

const Tokens = () => {
    const list = useQuery(tokenRoutes.list);
    const remove = useMutation(tokenRoutes.remove);
    const [text, setText] = useState('');
    const [editing, setEditing] = useState<Editing>(null);
    const [doomed, setDoomed] = useState<Token | null>(null);

    const confirmRemove = async (token: Token) => {
        try{
            await remove.run({ path: { id: token.id } });
            notify.success('Token revocado.');
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, tokenCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={(
                    <>
                        <SearchBox value={text} onChange={setText} placeholder='Buscar tokens' />
                        <Tool icon={Plus} label='Nuevo token' tone='outline' onPress={() => setEditing({ token: null })} />
                    </>
                )}>
                    <Crumb icon={KeyRound} label='Tokens' count={list.data?.length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no hay tokens.' text={text} fieldsOf={(token) => [token.email, token.comment, ...token.authorizedIps]} copy={tokenCopy}>
                {(tokens) => groupBy(tokens, (token) => token.email).map(([email, owned]) => (
                    <div key={email}>
                        <Band count={owned.length}>{email}</Band>
                        {owned.map((token) => <TokenRow key={token.id} token={token} onOpen={() => setEditing({ token })} onRemove={() => setDoomed(token)} />)}
                    </div>
                ))}
            </ListState>

            {editing === null ? null : <TokenDialog token={editing.token} onClose={() => setEditing(null)} />}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Revocar token'
                confirmLabel='Revocar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                Lo que use este token de {doomed?.email} dejará de poder entrar.
            </ConfirmDialog>
        </Page>
    );
};

export default Tokens;
