import PanelTitle from '@/modules/dashboard/components/PanelTitle';
import SpamSummary from '@/modules/dashboard/components/SpamSummary';
import Stat from '@/modules/dashboard/components/Stat';
import Page from '@/shared/components/layout/Page';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import Empty from '@/shared/components/ui/Empty';
import Face from '@/shared/components/ui/Face';
import Failure from '@/shared/components/ui/Failure';
import Meter from '@/shared/components/ui/Meter';
import RowsLoading from '@/shared/components/ui/RowsLoading';
import Status from '@/shared/components/ui/Status';
import { aliasRoutes } from '@/modules/aliases/contracts/alias';
import { domainRoutes } from '@/modules/domains/contracts/domain';
import { healthRoutes } from '@/modules/health/contracts/health';
import { userRoutes } from '@/modules/users/contracts/user';
import { domainOf, localPart } from '@/shared/utils/account';
import { formatBytes } from '@/shared/utils/format';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { House } from 'lucide-react';
import { Link } from 'react-router-dom';

const POLL_MS = 30_000;
const TOP_MAILBOXES = 6;

const BAR = <Bar><Crumb icon={House} label='Inicio' /></Bar>;

const Dashboard = () => {
    const domains = useQuery(domainRoutes.list);
    const users = useQuery(userRoutes.list);
    const aliases = useQuery(aliasRoutes.list);
    const services = useQuery(healthRoutes.services, undefined, { pollMs: POLL_MS });
    const rspamd = useQuery(healthRoutes.rspamd, undefined, { pollMs: POLL_MS });
    const failed = domains.error ?? users.error ?? aliases.error;

    if(failed !== undefined && (domains.data === null || users.data === null || aliases.data === null)){
        return <Page bar={BAR}><Failure error={failed} onRetry={() => { domains.reload(); users.reload(); aliases.reload(); }} /></Page>;
    }

    if(domains.data === null || users.data === null || aliases.data === null){
        return <Page bar={BAR}><RowsLoading /></Page>;
    }

    const mailboxes = users.data;
    const entries = aliases.data;
    const used = mailboxes.reduce((sum, user) => sum + user.quotaBytesUsed, 0);
    const assigned = mailboxes.reduce((sum, user) => sum + user.quotaBytes, 0);
    const disabled = mailboxes.filter((user) => !user.enabled).length;
    const top = [...mailboxes].sort((a, b) => b.quotaBytesUsed - a.quotaBytesUsed).slice(0, TOP_MAILBOXES);

    return (
        <Page bar={BAR}>
            <div className='grid grid-cols-2 border-b border-line md:grid-cols-4'>
                <Stat label='Dominios' value={String(domains.data.length)} note={`${domains.data.filter((domain) => domain.signupEnabled).length} con registro abierto`} />
                <Stat label='Buzones' value={String(mailboxes.length)} note={disabled === 0 ? 'Todos activos' : `${disabled} desactivados`} />
                <Stat label='Alias' value={String(entries.length)} note={`${entries.filter((alias) => alias.wildcard).length} comodines`} />
                <Stat label='Almacenamiento' value={formatBytes(used)} note={assigned === 0 ? 'Sin cuotas' : `de ${formatBytes(assigned)} asignados`} />
            </div>

            <div className='grid lg:grid-cols-[minmax(0,1fr)_22rem]'>
                <section className='min-w-0 border-b border-line lg:border-b-0'>
                    <PanelTitle aside={<Link to='/users' className='hover:text-foreground'>Ver todos</Link>}>Buzones que más ocupan</PanelTitle>
                    {top.length === 0 ? <Empty>Aún no hay buzones.</Empty> : null}
                    {top.map((user) => (
                        <Link key={user.email} to={`/users?peek=${encodeURIComponent(user.email)}`} className='flex h-10 items-center gap-3 border-b border-line/60 px-4 hover:bg-hover sm:px-6'>
                            <Face name={user.displayedName ?? localPart(user.email)} />
                            <span className='truncate text-sm'>{user.displayedName ?? localPart(user.email)}</span>
                            <span className='hidden truncate text-sm text-muted md:inline'>{user.email}</span>
                            <span className='ms-auto flex shrink-0 items-center gap-3'>
                                {user.quotaBytes > 0 ? <span className='hidden w-24 sm:block'><Meter used={user.quotaBytesUsed} total={user.quotaBytes} label={`Almacenamiento de ${user.email}`} /></span> : null}
                                <span className='w-16 text-end text-xs tabular-nums text-muted'>{formatBytes(user.quotaBytesUsed)}</span>
                            </span>
                        </Link>
                    ))}

                    <PanelTitle aside={<Link to='/domains' className='hover:text-foreground'>Ver todos</Link>}>Dominios</PanelTitle>
                    {domains.data.map((domain) => (
                        <Link key={domain.name} to={`/domains/${encodeURIComponent(domain.name)}`} className='flex h-10 items-center gap-3 border-b border-line/60 px-4 hover:bg-hover sm:px-6'>
                            <span className='truncate text-sm'>{domain.name}</span>
                            <span className='ms-auto flex shrink-0 gap-4 text-xs tabular-nums text-muted'>
                                <span>{mailboxes.filter((user) => domainOf(user.email) === domain.name).length} buzones</span>
                                <span>{entries.filter((alias) => domainOf(alias.email) === domain.name).length} alias</span>
                            </span>
                        </Link>
                    ))}
                </section>

                <aside className='flex flex-col border-line lg:border-s'>
                    <PanelTitle>Servicios</PanelTitle>
                    <div className='flex flex-col gap-2.5 border-b border-line px-4 py-4 sm:px-6'>
                        {services.data?.services.map((service) => (
                            <div key={service.name} className='flex items-center gap-2.5'>
                                <span className='w-20 text-sm'>{service.name}</span>
                                <Status tone={service.status === 'up' ? 'success' : 'danger'} label={service.status === 'up' ? 'En marcha' : service.detail ?? 'Caído'} />
                            </div>
                        ))}
                    </div>
                    <PanelTitle>Antispam</PanelTitle>
                    {rspamd.data?.available === true && rspamd.data.stats !== undefined ? <SpamSummary stats={rspamd.data.stats} /> : <p className='px-4 py-4 text-xs text-muted sm:px-6'>rspamd no responde ahora mismo.</p>}
                </aside>
            </div>
        </Page>
    );
};

export default Dashboard;
