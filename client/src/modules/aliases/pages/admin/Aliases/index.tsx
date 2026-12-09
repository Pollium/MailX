import AliasDialog from '@/modules/aliases/components/AliasDialog';
import AliasRow from '@/modules/aliases/components/AliasRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Band from '@/shared/components/ui/Band';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { aliasCopy } from '@/modules/aliases/i18n/errors';
import { Alias, aliasRoutes } from '@/modules/aliases/contracts/alias';
import { notify } from '@/shared/services/toast';
import { domainOf } from '@/shared/utils/account';
import { groupBy } from '@/shared/utils/group';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { AtSign, Plus } from 'lucide-react';
import { useState } from 'react';

type Editing = { alias: Alias | null } | null;

const Aliases = () => {
    const list = useQuery(aliasRoutes.list);
    const remove = useMutation(aliasRoutes.remove);
    const [text, setText] = useState('');
    const [editing, setEditing] = useState<Editing>(null);
    const [doomed, setDoomed] = useState<Alias | null>(null);

    const confirmRemove = async (alias: Alias) => {
        try{
            await remove.run({ path: { email: alias.email } });
            notify.success(`Borraste ${alias.email}.`);
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, aliasCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={(
                    <>
                        <SearchBox value={text} onChange={setText} placeholder='Buscar alias' />
                        <Tool icon={Plus} label='Nuevo alias' tone='outline' onPress={() => setEditing({ alias: null })} />
                    </>
                )}>
                    <Crumb icon={AtSign} label='Alias' count={list.data?.length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no hay alias.' text={text} fieldsOf={(alias) => [alias.email, alias.comment, ...alias.destination]} copy={aliasCopy}>
                {(aliases) => groupBy(aliases, (alias) => domainOf(alias.email)).map(([domain, group]) => (
                    <div key={domain}>
                        <Band count={group.length}>{domain}</Band>
                        {group.map((alias) => <AliasRow key={alias.email} alias={alias} onOpen={() => setEditing({ alias })} onRemove={() => setDoomed(alias)} />)}
                    </div>
                ))}
            </ListState>

            {editing === null ? null : <AliasDialog alias={editing.alias} onClose={() => setEditing(null)} />}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Borrar alias'
                confirmLabel='Borrar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                {doomed?.email} dejará de recibir correo. No se puede deshacer.
            </ConfirmDialog>
        </Page>
    );
};

export default Aliases;
