import AlternativeDialog from '@/modules/alternatives/components/AlternativeDialog';
import AlternativeRow from '@/modules/alternatives/components/AlternativeRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { alternativeCopy } from '@/modules/alternatives/i18n/errors';
import { Alternative, alternativeRoutes } from '@/modules/alternatives/contracts/alternative';
import { notify } from '@/shared/services/toast';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Network, Plus } from 'lucide-react';
import { useState } from 'react';

const Alternatives = () => {
    const list = useQuery(alternativeRoutes.list);
    const remove = useMutation(alternativeRoutes.remove);
    const [text, setText] = useState('');
    const [isCreating, setCreating] = useState(false);
    const [doomed, setDoomed] = useState<Alternative | null>(null);

    const confirmRemove = async (alternative: Alternative) => {
        try{
            await remove.run({ path: { name: alternative.name } });
            notify.success(`Borraste ${alternative.name}.`);
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, alternativeCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={(
                    <>
                        <SearchBox value={text} onChange={setText} placeholder='Buscar' />
                        <Tool icon={Plus} label='Nuevo alternativo' tone='outline' onPress={() => setCreating(true)} />
                    </>
                )}>
                    <Crumb icon={Network} label='Dominios alternativos' count={list.data?.length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no hay dominios alternativos.' text={text} fieldsOf={(alternative) => [alternative.name, alternative.domain]} copy={alternativeCopy}>
                {(alternatives) => alternatives.map((alternative) => <AlternativeRow key={alternative.name} alternative={alternative} onRemove={() => setDoomed(alternative)} />)}
            </ListState>

            {isCreating ? <AlternativeDialog onClose={() => setCreating(false)} /> : null}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Borrar dominio alternativo'
                confirmLabel='Borrar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                El correo para {doomed?.name} dejará de llegar a {doomed?.domain}.
            </ConfirmDialog>
        </Page>
    );
};

export default Alternatives;
