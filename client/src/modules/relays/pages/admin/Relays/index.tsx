import RelayDialog from '@/modules/relays/components/RelayDialog';
import RelayRow from '@/modules/relays/components/RelayRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { relayCopy } from '@/modules/relays/i18n/errors';
import { Relay, relayRoutes } from '@/modules/relays/contracts/relay';
import { notify } from '@/shared/services/toast';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Plus, Server } from 'lucide-react';
import { useState } from 'react';

type Editing = { relay: Relay | null } | null;

const Relays = () => {
    const list = useQuery(relayRoutes.list);
    const remove = useMutation(relayRoutes.remove);
    const [text, setText] = useState('');
    const [editing, setEditing] = useState<Editing>(null);
    const [doomed, setDoomed] = useState<Relay | null>(null);

    const confirmRemove = async (relay: Relay) => {
        try{
            await remove.run({ path: { name: relay.name } });
            notify.success(`Borraste el relay de ${relay.name}.`);
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, relayCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={(
                    <>
                        <SearchBox value={text} onChange={setText} placeholder='Buscar relays' />
                        <Tool icon={Plus} label='Nuevo relay' tone='outline' onPress={() => setEditing({ relay: null })} />
                    </>
                )}>
                    <Crumb icon={Server} label='Relays' count={list.data?.length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no hay relays.' text={text} fieldsOf={(relay) => [relay.name, relay.smtp, relay.comment]} copy={relayCopy}>
                {(relays) => relays.map((relay) => <RelayRow key={relay.name} relay={relay} onOpen={() => setEditing({ relay })} onRemove={() => setDoomed(relay)} />)}
            </ListState>

            {editing === null ? null : <RelayDialog relay={editing.relay} onClose={() => setEditing(null)} />}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Borrar relay'
                confirmLabel='Borrar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                El correo para {doomed?.name} dejará de reenviarse por este relay.
            </ConfirmDialog>
        </Page>
    );
};

export default Relays;
