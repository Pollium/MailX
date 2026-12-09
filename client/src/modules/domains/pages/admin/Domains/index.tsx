import DomainDialog from '@/modules/domains/components/DomainDialog';
import DomainRow from '@/modules/domains/components/DomainRow';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Page from '@/shared/components/layout/Page';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { Domain, domainRoutes } from '@/modules/domains/contracts/domain';
import { notify } from '@/shared/services/toast';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Globe, Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

type Editing = { domain: Domain | null } | null;

const Domains = () => {
    const navigate = useNavigate();
    const list = useQuery(domainRoutes.list);
    const summary = useQuery(domainRoutes.dnsSummary);
    const remove = useMutation(domainRoutes.remove, { invalidates: [domainRoutes.dnsSummary] });
    const [text, setText] = useState('');
    const [editing, setEditing] = useState<Editing>(null);
    const [doomed, setDoomed] = useState<Domain | null>(null);
    const statusOf = new Map(summary.data?.map((item) => [item.name, item.status]));

    const confirmRemove = async (domain: Domain) => {
        try{
            await remove.run({ path: { name: domain.name } });
            notify.success(`Borraste ${domain.name}.`);
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, domainCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={(
                    <>
                        <SearchBox value={text} onChange={setText} placeholder='Buscar dominios' />
                        <Tool icon={Plus} label='Nuevo dominio' tone='outline' onPress={() => setEditing({ domain: null })} />
                    </>
                )}>
                    <Crumb icon={Globe} label='Dominios' count={list.data?.length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no hay dominios.' text={text} fieldsOf={(domain) => [domain.name, domain.comment]} copy={domainCopy}>
                {(domains) => domains.map((domain) => (
                    <DomainRow
                        key={domain.name}
                        domain={domain}
                        status={statusOf.get(domain.name)}
                        onOpen={() => void navigate(`/domains/${encodeURIComponent(domain.name)}`)}
                        onEdit={() => setEditing({ domain })}
                        onRemove={() => setDoomed(domain)}
                    />
                ))}
            </ListState>

            {editing === null ? null : <DomainDialog domain={editing.domain} onClose={() => setEditing(null)} />}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Borrar dominio'
                confirmLabel='Borrar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                Se borrará {doomed?.name} con todos sus usuarios y alias. No se puede deshacer.
            </ConfirmDialog>
        </Page>
    );
};

export default Domains;
