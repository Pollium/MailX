import { useState } from 'react';
import PageBody from '@/shared/components/layout/PageBody';
import { Link, useParams } from 'react-router-dom';
import { Button, ScrollShadow, Spinner } from '@heroui/react';
import { AlertTriangle, ArrowLeft, Download, KeyRound, RefreshCw } from 'lucide-react';
import { ApiError } from '@/shared/services/ApiError';
import { notify } from '@/shared/services/toast';
import { Modal } from '@/shared/components/overlay/Modal';
import { ManagersCard } from '@/modules/managers/components/ManagersCard';
import { DnsStatusBadge } from '@/modules/domains/components/DnsStatusBadge';
import { DnsRecordCard } from '@/modules/domains/components/DnsRecordCard';
import {
    useDomain,
    useDomainDnsCheck,
    useRegenerateDkim,
} from '@/modules/domains/hooks/useDomains';
import { zonefileUrl } from '@/modules/domains/api/api';
import type { DnsCheckItem } from '@/modules/domains/contracts/domain';

function DnsCheckRow({ item, domain }: { item: DnsCheckItem; domain: string }) {
    const needsAction = item.status === 'missing' || item.status === 'mismatch';
    return (
        <div className='rounded-md border border-border p-3'>
            <div className='flex items-center justify-between gap-3'>
                <span className='text-sm font-medium'>{item.label}</span>
                <DnsStatusBadge status={item.status} />
            </div>
            {needsAction && item.expected ? (
                <div className='mt-2 space-y-1.5'>
                    <p className='text-xs text-muted-foreground'>
                        {item.status === 'missing'
                            ? 'Crea este registro en tu DNS:'
                            : 'Tu DNS no coincide. Debería ser:'}
                    </p>
                    <DnsRecordCard record={item.expected} domain={domain} status={item.status} />
                    {item.found && (
                        <div className='space-y-0.5'>
                            <p className='text-xs text-muted-foreground'>Encontrado ahora</p>
                            <ScrollShadow orientation='horizontal' hideScrollBar className='min-w-0 flex-1'>
                                <code className='block rounded bg-muted-surface px-2 py-1 font-mono text-xs text-muted-foreground'>
                                    {item.found}
                                </code>
                            </ScrollShadow>
                        </div>
                    )}
                </div>
            ) : (
                item.found && (
                    <div className='mt-2 space-y-0.5'>
                        <p className='text-xs text-muted-foreground'>Encontrado</p>
                        <ScrollShadow orientation='horizontal' hideScrollBar className='min-w-0 flex-1'>
                            <code className='block rounded bg-muted-surface px-2 py-1 font-mono text-xs text-muted-foreground'>
                                {item.found}
                            </code>
                        </ScrollShadow>
                    </div>
                )
            )}
        </div>
    );
}

const DomainDetail = () => {
    const { name = '' } = useParams();
    const domainQuery = useDomain(name);
    const dnsCheck = useDomainDnsCheck(name);
    const regenerate = useRegenerateDkim();
    const [confirmOpen, setConfirmOpen] = useState(false);

    const domain = domainQuery.data;

    if (domainQuery.loading) {
        return (
            <PageBody width='wide'>
                <div className='flex h-40 items-center justify-center'>
                    <Spinner />
                </div>
            </PageBody>
        );
    }

    if (domainQuery.error || !domain) {
        const message =
            domainQuery.error instanceof ApiError
                ? domainQuery.error.message
                : 'No se pudo cargar el dominio.';
        return (
            <PageBody width='wide'>
                <div className='rounded-md border border-destructive/50 p-4 text-sm text-destructive'>
                    {message}
                </div>
            </PageBody>
        );
    }

    const dns = domain.dns;
    const hasDns =
        dns &&
        (dns.mx ||
            dns.spf ||
            dns.dkim ||
            dns.dmarc ||
            dns.dmarcReport ||
            (dns.tlsa && dns.tlsa.length > 0) ||
            (dns.autoconfig && dns.autoconfig.length > 0));

    const missingLabels = (dnsCheck.data?.checks ?? [])
        .filter((c) => c.status === 'missing')
        .map((c) => c.label);

    const onRegenerateDkim = async () => {
        try {
            await regenerate.send(domain.name);
            await domainQuery.send();
            notify.success('Claves DKIM/DMARC regeneradas.');
            setConfirmOpen(false);
        } catch (err) {
            notify.error(err instanceof ApiError ? err.message : 'No se pudo regenerar.');
        }
    };

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <div className='flex items-center gap-3'>
                    <Link
                        to='/domains'
                        aria-label='Volver'
                        className='inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted-surface'
                    >
                        <ArrowLeft className='size-4' />
                    </Link>
                    <div>
                        <h1 className='text-2xl font-semibold tracking-tight'>{domain.name}</h1>
                        <p className='text-sm text-muted-foreground'>
                            {domain.comment ?? 'Detalle del dominio'}
                        </p>
                    </div>
                </div>

                <ManagersCard domain={domain.name} />

                <div className='rounded-xl border border-border bg-card p-5 text-card-foreground'>
                    <div className='flex flex-row items-start justify-between gap-4'>
                        <div className='space-y-1'>
                            <h2 className='text-base font-semibold'>Registros DNS</h2>
                            <p className='text-sm text-muted-foreground'>
                                Configura estos registros en tu proveedor DNS.
                            </p>
                        </div>
                        <div className='flex shrink-0 items-center gap-2'>
                            <a
                                href={zonefileUrl(domain.name)}
                                download
                                className='inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted-surface'
                            >
                                <Download className='size-4' />
                                <span className='hidden sm:inline'>Zonefile</span>
                            </a>
                            <Button
                                variant='outline'
                                size='sm'
                                isDisabled={regenerate.loading}
                                isPending={regenerate.loading}
                                onPress={() => setConfirmOpen(true)}
                            >
                                <KeyRound className='size-4' />
                                <span className='hidden sm:inline'>Regenerar DKIM</span>
                            </Button>
                        </div>
                    </div>
                    <div className='mt-4 space-y-3'>
                        {dns?.mx && <DnsRecordCard record={dns.mx} domain={domain.name} />}
                        {dns?.spf && <DnsRecordCard record={dns.spf} domain={domain.name} />}
                        {dns?.dkim ? (
                            <DnsRecordCard record={dns.dkim} domain={domain.name} />
                        ) : (
                            <div className='rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground'>
                                Las claves DKIM aún no se han generado. Pulsa{' '}
                                <strong>Regenerar DKIM</strong> para obtener los registros DKIM y DMARC
                                de este dominio.
                            </div>
                        )}
                        {dns?.dmarc && <DnsRecordCard record={dns.dmarc} domain={domain.name} />}
                        {dns?.dmarcReport && (
                            <DnsRecordCard record={dns.dmarcReport} domain={domain.name} />
                        )}
                        {dns?.tlsa?.map((r, i) => (
                            <DnsRecordCard key={`tlsa-${i}`} record={r} domain={domain.name} />
                        ))}
                        {dns?.autoconfig?.map((r, i) => (
                            <DnsRecordCard key={`auto-${i}`} record={r} domain={domain.name} />
                        ))}
                        {!hasDns && (
                            <p className='text-sm text-muted-foreground'>
                                No hay registros DNS disponibles.
                            </p>
                        )}
                    </div>
                </div>

                <div className='rounded-xl border border-border bg-card p-5 text-card-foreground'>
                    <div className='flex flex-row items-start justify-between gap-4'>
                        <div className='space-y-1'>
                            <h2 className='text-base font-semibold'>Verificar DNS</h2>
                            <p className='text-sm text-muted-foreground'>
                                Compara los registros esperados con los publicados en tu DNS.
                            </p>
                        </div>
                        <Button
                            variant='outline'
                            size='sm'
                            className='shrink-0'
                            onPress={() => void dnsCheck.send()}
                            isDisabled={dnsCheck.loading}
                            isPending={dnsCheck.loading}
                        >
                            <RefreshCw className='size-4' />
                            <span className='hidden sm:inline'>Revalidar</span>
                        </Button>
                    </div>
                    <div className='mt-4 space-y-3'>
                        {missingLabels.length > 0 && (
                            <div className='flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive'>
                                <AlertTriangle className='mt-0.5 size-4 shrink-0' />
                                <p>
                                    Configuración DNS incompleta: falta{' '}
                                    <strong>{missingLabels.join(', ')}</strong>. Hasta publicar estos
                                    registros en tu DNS, este dominio no funcionará correctamente para el
                                    correo.
                                </p>
                            </div>
                        )}
                        {dnsCheck.error && (
                            <p className='text-sm text-destructive'>
                                {dnsCheck.error instanceof ApiError
                                    ? dnsCheck.error.message
                                    : 'No se pudo verificar el DNS.'}
                            </p>
                        )}
                        {dnsCheck.loading && (
                            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                                <Spinner />
                                Consultando DNS en vivo…
                            </div>
                        )}
                        {dnsCheck.data?.checks.map((item) => (
                            <DnsCheckRow key={item.type} item={item} domain={domain.name} />
                        ))}
                    </div>
                </div>

                <Modal
                    isOpen={confirmOpen}
                    onClose={() => !regenerate.loading && setConfirmOpen(false)}
                    size='sm'
                >
                    <div className='space-y-4'>
                        <div className='space-y-1'>
                            <h2 className='text-lg font-semibold'>¿Regenerar claves DKIM/DMARC?</h2>
                            <p className='text-sm text-muted-foreground'>
                                Se generará un par de claves nuevo para {domain.name}. El registro DKIM
                                cambiará y deberás actualizarlo en tu DNS, o los correos firmados con la
                                clave anterior podrían fallar la verificación hasta que propague.
                            </p>
                        </div>
                        <div className='flex justify-end gap-2'>
                            <Button
                                variant='ghost'
                                onPress={() => setConfirmOpen(false)}
                                isDisabled={regenerate.loading}
                            >
                                Cancelar
                            </Button>
                            <Button
                                onPress={() => void onRegenerateDkim()}
                                isPending={regenerate.loading}
                            >
                                Regenerar
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </PageBody>
    );
};

export default DomainDetail;
