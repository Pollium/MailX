import FetchDialog from '@/modules/fetch/components/FetchDialog';
import FetchRow from '@/modules/fetch/components/FetchRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Band from '@/shared/components/ui/Band';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { fetchCopy } from '@/modules/fetch/i18n/errors';
import { Fetch, fetchRoutes } from '@/modules/fetch/contracts/fetch';
import { notify } from '@/shared/services/toast';
import { groupBy } from '@/shared/utils/group';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Download, Plus } from 'lucide-react';
import { useState } from 'react';

type Editing = { fetch: Fetch | null } | null;

const Fetches = () => {
    const list = useQuery(fetchRoutes.list);
    const remove = useMutation(fetchRoutes.remove);
    const [text, setText] = useState('');
    const [editing, setEditing] = useState<Editing>(null);
    const [doomed, setDoomed] = useState<Fetch | null>(null);

    const confirmRemove = async (fetch: Fetch) => {
        try{
            await remove.run({ path: { id: fetch.id } });
            notify.success(`Ya no se trae el correo de ${fetch.username}.`);
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, fetchCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={(
                    <>
                        <SearchBox value={text} onChange={setText} placeholder='Buscar cuentas' />
                        <Tool icon={Plus} label='Nueva cuenta' tone='outline' onPress={() => setEditing({ fetch: null })} />
                    </>
                )}>
                    <Crumb icon={Download} label='Cuentas externas' count={list.data?.length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no se trae correo de otras cuentas.' text={text} fieldsOf={(fetch) => [fetch.userEmail, fetch.username, fetch.host]} copy={fetchCopy}>
                {(fetches) => groupBy(fetches, (fetch) => fetch.userEmail).map(([email, owned]) => (
                    <div key={email}>
                        <Band count={owned.length}>{email}</Band>
                        {owned.map((fetch) => <FetchRow key={fetch.id} fetch={fetch} onOpen={() => setEditing({ fetch })} onRemove={() => setDoomed(fetch)} />)}
                    </div>
                ))}
            </ListState>

            {editing === null ? null : <FetchDialog fetch={editing.fetch} onClose={() => setEditing(null)} />}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Borrar cuenta externa'
                confirmLabel='Borrar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                Se dejará de traer el correo de {doomed?.username} en {doomed?.host}. Lo ya traído se queda.
            </ConfirmDialog>
        </Page>
    );
};

export default Fetches;
