import { Link, useParams } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowLeft,
    Download,
    KeyRound,
    RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

import type { DnsCheckItem } from '@/shared';
import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import { ManagersCard } from '@/features/managers/ManagersCard';
import { DnsStatusBadge } from '@/features/domains/DnsStatusBadge';
import { DnsRecordCard } from '@/features/domains/DnsRecordCard';
import {
    useDomain,
    useDomainDnsCheck,
    useRegenerateDkim,
    zonefileUrl,
} from '@/features/domains/api';

function DnsCheckRow({ item, domain }: { item: DnsCheckItem; domain: string }) {
    const needsAction = item.status === 'missing' || item.status === 'mismatch';
    return (
        <div className="rounded-md border p-3">
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">{item.label}</span>
                <DnsStatusBadge status={item.status} />
            </div>
            {needsAction && item.expected ? (
                <div className="mt-2 space-y-1.5">
                    <p className="text-xs text-muted-foreground">
                        {item.status === 'missing'
                            ? 'Crea este registro en tu DNS:'
                            : 'Tu DNS no coincide. Debería ser:'}
                    </p>
                    <DnsRecordCard record={item.expected} domain={domain} status={item.status} />
                    {item.found && (
                        <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">Encontrado ahora</p>
                            <code className="block overflow-x-auto rounded bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
                                {item.found}
                            </code>
                        </div>
                    )}
                </div>
            ) : (
                item.found && (
                    <div className="mt-2 space-y-0.5">
                        <p className="text-xs text-muted-foreground">Encontrado</p>
                        <code className="block overflow-x-auto rounded bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
                            {item.found}
                        </code>
                    </div>
                )
            )}
        </div>
    );
}

export function DomainDetailPage() {
    const { name = '' } = useParams();
    const { data: domain, isLoading, isError, error } = useDomain(name);
    const regenerateDkim = useRegenerateDkim();
    const dnsCheck = useDomainDnsCheck(name);

    if (isLoading) {
        return (
            <div className="flex h-40 items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

    if (isError || !domain) {
        return (
            <div className="rounded-md border border-destructive/50 p-4 text-sm text-destructive">
                {apiErrorMessage(error, 'No se pudo cargar el dominio.')}
            </div>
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
            await regenerateDkim.mutateAsync(domain.name);
            toast.success('Claves DKIM/DMARC regeneradas.');
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo regenerar.'));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" asChild>
                    <Link to="/domains" aria-label="Volver">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {domain.name}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {domain.comment ?? 'Detalle del dominio'}
                    </p>
                </div>
            </div>

            <ManagersCard domain={domain.name} />

            <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                    <div className="space-y-1.5">
                        <CardTitle>Registros DNS</CardTitle>
                        <CardDescription>
                            Configura estos registros en tu proveedor DNS.
                        </CardDescription>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <Button variant="outline" size="sm" className="gap-2" asChild>
                            <a href={zonefileUrl(domain.name)} download>
                                <Download className="h-4 w-4" />
                                <span className="hidden sm:inline">Zonefile</span>
                            </a>
                        </Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2"
                                    disabled={regenerateDkim.isPending}
                                >
                                    {regenerateDkim.isPending ? (
                                        <Spinner />
                                    ) : (
                                        <KeyRound className="h-4 w-4" />
                                    )}
                                    <span className="hidden sm:inline">Regenerar DKIM</span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>¿Regenerar claves DKIM/DMARC?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Se generará un par de claves nuevo para {domain.name}. El
                                        registro DKIM cambiará y deberás actualizarlo en tu DNS, o
                                        los correos firmados con la clave anterior podrían fallar la
                                        verificación hasta que propague.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={regenerateDkim.isPending}>
                                        Cancelar
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={(e) => {
                                            e.preventDefault();
                                            void onRegenerateDkim();
                                        }}
                                        disabled={regenerateDkim.isPending}
                                    >
                                        Regenerar
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {dns?.mx && <DnsRecordCard record={dns.mx} domain={domain.name} />}
                    {dns?.spf && <DnsRecordCard record={dns.spf} domain={domain.name} />}
                    {dns?.dkim ? (
                        <DnsRecordCard record={dns.dkim} domain={domain.name} />
                    ) : (
                        <div className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                            Las claves DKIM aún no se han generado. Pulsa{' '}
                            <strong>Regenerar DKIM</strong> para obtener los registros DKIM y
                            DMARC de este dominio.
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
                        <p className="text-sm text-muted-foreground">
                            No hay registros DNS disponibles.
                        </p>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                    <div className="space-y-1.5">
                        <CardTitle>Verificar DNS</CardTitle>
                        <CardDescription>
                            Compara los registros esperados con los publicados en tu DNS.
                        </CardDescription>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0 gap-2"
                        onClick={() => void dnsCheck.refetch()}
                        disabled={dnsCheck.isFetching}
                    >
                        {dnsCheck.isFetching ? (
                            <Spinner />
                        ) : (
                            <RefreshCw className="h-4 w-4" />
                        )}
                        <span className="hidden sm:inline">Revalidar</span>
                    </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                    {missingLabels.length > 0 && (
                        <div className="flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <p>
                                Configuración DNS incompleta: falta{' '}
                                <strong>{missingLabels.join(', ')}</strong>. Hasta publicar estos
                                registros en tu DNS, este dominio no funcionará correctamente para
                                el correo.
                            </p>
                        </div>
                    )}
                    {dnsCheck.isError && (
                        <p className="text-sm text-destructive">
                            {apiErrorMessage(dnsCheck.error, 'No se pudo verificar el DNS.')}
                        </p>
                    )}
                    {dnsCheck.isLoading && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Spinner />
                            Consultando DNS en vivo…
                        </div>
                    )}
                    {dnsCheck.data?.checks.map((item) => (
                        <DnsCheckRow key={item.type} item={item} domain={domain.name} />
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
