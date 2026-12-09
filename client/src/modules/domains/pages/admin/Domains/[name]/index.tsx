import DomainDialog from '@/modules/domains/components/DomainDialog';
import DnsCheckLine from '@/modules/domains/components/DnsCheckLine';
import DnsRecordLine from '@/modules/domains/components/DnsRecordLine';
import ManagersSection from '@/modules/managers/components/ManagersSection';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Bar from '@/shared/components/ui/Bar';
import Empty from '@/shared/components/ui/Empty';
import Failure from '@/shared/components/ui/Failure';
import Property from '@/shared/components/ui/Property';
import Section from '@/shared/components/ui/Section';
import Tool from '@/shared/components/ui/Tool';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { Domain, domainRoutes } from '@/modules/domains/contracts/domain';
import { download } from '@/shared/services/download';
import { notify } from '@/shared/services/toast';
import { formatBytes } from '@/shared/utils/format';
import { Spinner } from '@heroui/react';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Download, Globe, KeyRound, Pencil, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const limitOf = (value: number): string => (value < 0 ? 'Sin límite' : String(value));

const recordsOf = (domain: Domain): string[] => [
    domain.dns.mx,
    domain.dns.spf,
    domain.dns.dkim,
    domain.dns.dmarc,
    domain.dns.dmarcReport,
    ...domain.dns.tlsa ?? [],
    ...domain.dns.autoconfig ?? []
].filter((record): record is string => record !== null);

const DomainDetail = () => {
    const { name = '' } = useParams();
    const detail = useQuery(domainRoutes.get, { path: { name } });
    const check = useQuery(domainRoutes.dnsCheck, { path: { name } }, { fresh: true });
    const regenerate = useMutation(domainRoutes.regenerateDkim, { path: { name }, invalidates: [domainRoutes.dnsCheck] });
    const [isEditing, setEditing] = useState(false);
    const [isRegenerating, setRegenerating] = useState(false);
    const domain = detail.data;

    const saveZonefile = async () => {
        try{
            await download(domainRoutes.zonefile, { path: { name } }, `${name}.zone`);
        }catch(error: unknown){
            notify.failure(error, domainCopy);
        }
    };

    const confirmRegenerate = async () => {
        try{
            await regenerate.run();
            notify.success('Claves DKIM nuevas. Actualiza el registro en tu DNS.');
            setRegenerating(false);
        }catch(error: unknown){
            notify.failure(error, domainCopy);
        }
    };

    return (
        <Page
            bar={(
                <Bar actions={domain === null ? null : (
                    <>
                        <Tool icon={Download} label='Zonefile' onPress={() => void saveZonefile()} />
                        <Tool icon={Pencil} label='Editar' tone='outline' onPress={() => setEditing(true)} />
                    </>
                )}>
                    <Link to='/domains' className='flex items-center gap-2 text-sm text-muted hover:text-foreground'>
                        <Globe className='size-4' aria-hidden='true' />
                        Dominios
                    </Link>
                    <span className='text-faint' aria-hidden='true'>/</span>
                    <span className='truncate text-sm font-medium'>{name}</span>
                </Bar>
            )}
        >
            {detail.error !== undefined && domain === null ? <Failure error={detail.error} onRetry={detail.reload} copy={domainCopy} /> : null}
            {domain === null ? null : (
                <div className='mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-8 sm:px-6'>
                    <div className='flex flex-col gap-1'>
                        <h1 className='text-xl font-semibold tracking-tight'>{domain.name}</h1>
                        {domain.comment === null ? null : <p className='text-sm text-muted'>{domain.comment}</p>}
                    </div>

                    <div className='flex flex-col gap-0.5'>
                        <Property label='Usuarios'>{limitOf(domain.maxUsers)}</Property>
                        <Property label='Alias'>{limitOf(domain.maxAliases)}</Property>
                        <Property label='Cuota por buzón'>{formatBytes(domain.maxQuotaBytes, { zeroAs: 'Sin límite' })}</Property>
                        <Property label='Registro'>{domain.signupEnabled ? 'Abierto' : 'Cerrado'}</Property>
                        <Property label='Alternativos'>{domain.alternatives.length === 0 ? <span className='text-faint'>Ninguno</span> : domain.alternatives.join(', ')}</Property>
                    </div>

                    <ManagersSection domain={domain.name} />

                    <Section
                        title='Verificación DNS'
                        note='Lo que el DNS publica ahora, comparado con lo que Mailu espera.'
                        aside={<Tool icon={RotateCw} label='Verificar' isDisabled={check.loading} onPress={check.reload} />}
                    >
                        {check.loading && check.data === null ? <div className='grid h-20 place-items-center'><Spinner size='sm' /></div> : null}
                        {check.error !== undefined ? <Failure error={check.error} onRetry={check.reload} /> : null}
                        {check.data?.checks.map((item) => <DnsCheckLine key={item.type} item={item} />)}
                    </Section>

                    <Section
                        title='Registros'
                        note='Publica estos registros en tu proveedor DNS.'
                        aside={<Tool icon={KeyRound} label='Regenerar DKIM' onPress={() => setRegenerating(true)} />}
                    >
                        {recordsOf(domain).length === 0 ? <Empty>Este dominio aún no tiene registros.</Empty> : null}
                        {recordsOf(domain).map((record) => <DnsRecordLine key={record} record={record} domain={domain.name} />)}
                    </Section>
                </div>
            )}

            {isEditing && domain !== null ? <DomainDialog domain={domain} onClose={() => setEditing(false)} /> : null}

            <ConfirmDialog
                isOpen={isRegenerating}
                title='Regenerar claves DKIM'
                confirmLabel='Regenerar'
                isDanger={false}
                isBusy={regenerate.loading}
                onConfirm={() => void confirmRegenerate()}
                onClose={() => setRegenerating(false)}
            >
                El registro DKIM de {name} cambiará. Hasta que publiques el nuevo, el correo firmado puede no verificarse.
            </ConfirmDialog>
        </Page>
    );
};

export default DomainDetail;
