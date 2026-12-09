import { useMemo } from 'react';
import PageBody from '@/shared/components/layout/PageBody';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Card, Skeleton } from '@heroui/react';
import {
    Activity,
    AtSign,
    CircleDot,
    Globe,
    HardDrive,
    ShieldCheck,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { cn } from '@/shared/utils/cn';
import { ApiError } from '@/shared/services/ApiError';
import { formatBytes } from '@/shared/utils/format';
import { UsageBar } from '@/shared/components/ui/UsageBar';
import { useSession } from '@/shared/hooks/routing/useSession';
import { ROLE_LABEL } from '@/shared/utils/account';
import { domainRoutes } from '@/modules/domains/contracts/domain';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { userRoutes } from '@/modules/users/contracts/user';
import { aliasRoutes } from '@/modules/aliases/contracts/alias';
import { useMySettings } from '@/modules/settings/hooks/useSettings';
import { useHealthRspamd, useHealthServices } from '@/modules/health/hooks/useHealth';
import { MailAvatar } from '@/modules/mail/components/MailAvatar';
import type { Role } from '@/modules/auth/contracts/auth';
import type { RspamdStats, ServiceStatus } from '@/modules/health/contracts/health';

function domainOf(email: string): string {
    return email.split('@')[1] ?? '';
}

const Dashboard = () => {
    const { user } = useSession();
    const domains = { list: useQuery(domainRoutes.list) };
    const users = { list: useQuery(userRoutes.list) };
    const aliases = { list: useQuery(aliasRoutes.list) };
    const me = useMySettings();
    const services = useHealthServices();
    const rspamd = useHealthRspamd();

    const isLoading = domains.list.loading || users.list.loading || aliases.list.loading;
    const error = domains.list.error ?? users.list.error ?? aliases.list.error;
    const isError = Boolean(domains.list.error || users.list.error || aliases.list.error);

    const greetingName =
        me.data?.displayedName?.trim() ||
        (user ? (user.email.split('@')[0] ?? user.email) : '');

    const stats = useMemo(() => {
        const u = users.list.data ?? [];
        const d = domains.list.data ?? [];
        const a = aliases.list.data ?? [];

        const usedTotal = u.reduce((sum, x) => sum + x.quotaBytesUsed, 0);
        const capped = u.filter((x) => x.quotaBytes > 0);
        const quotaTotal = capped.reduce((sum, x) => sum + x.quotaBytes, 0);
        const disabled = u.filter((x) => !x.enabled).length;

        const topMailboxes = [...u]
            .sort((x, y) => y.quotaBytesUsed - x.quotaBytesUsed)
            .slice(0, 5);

        const domainRows = [...d]
            .sort((x, y) => x.name.localeCompare(y.name))
            .map((dom) => ({
                name: dom.name,
                users: u.filter((x) => domainOf(x.email) === dom.name).length,
                aliases: a.filter((x) => domainOf(x.email) === dom.name).length,
            }));

        return {
            counts: { domains: d.length, users: u.length, aliases: a.length, disabled },
            usedTotal,
            quotaTotal,
            topMailboxes,
            domainRows,
        };
    }, [domains.list.data, users.list.data, aliases.list.data]);

    if (isLoading) return <DashboardSkeleton />;

    if (isError) {
        return (
            <PageBody width='wide'>
                <div className='space-y-6'>
                    <Header name={greetingName} role={user?.role} />
                    <div className='rounded-xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive'>
                        {error instanceof ApiError
                            ? error.message
                            : 'No se pudieron cargar las estadísticas.'}
                    </div>
                </div>
            </PageBody>
        );
    }

    const { counts, usedTotal, quotaTotal, topMailboxes, domainRows } = stats;
    const globalPct =
        quotaTotal > 0 ? Math.min(100, Math.round((usedTotal / quotaTotal) * 100)) : null;

    return (
        <PageBody width='wide'>
            <div className='space-y-6'>
                <Header name={greetingName} role={user?.role} />

                <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
                    <Kpi icon={Globe} label='Dominios' value={counts.domains} />
                    <Kpi
                        icon={Users}
                        label='Buzones'
                        value={counts.users}
                        hint={counts.disabled > 0 ? `${counts.disabled} desactivado${counts.disabled === 1 ? '' : 's'}` : undefined}
                    />
                    <Kpi icon={AtSign} label='Alias' value={counts.aliases} />
                    <Kpi icon={HardDrive} label='Almacenamiento' value={formatBytes(usedTotal)} />
                </div>

                <div className='grid gap-6 lg:grid-cols-2'>
                    <Card className='p-5'>
                        <div className='flex items-baseline justify-between'>
                            <h2 className='text-sm font-semibold tracking-tight'>Almacenamiento</h2>
                            <span className='text-xs tabular-nums text-muted-foreground'>
                                {formatBytes(usedTotal)}
                                {quotaTotal > 0 && ` de ${formatBytes(quotaTotal)}`}
                            </span>
                        </div>
                        {globalPct !== null && (
                            <div className='mt-3'>
                                <UsageBar pct={globalPct} />
                                <p className='mt-1 text-xs tabular-nums text-muted-foreground'>
                                    {globalPct}% utilizado
                                </p>
                            </div>
                        )}

                        <div className='mt-5 space-y-3'>
                            <p className='text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'>
                                Mayor consumo
                            </p>
                            {topMailboxes.length === 0 ? (
                                <p className='text-sm text-muted-foreground'>Sin buzones todavía.</p>
                            ) : (
                                topMailboxes.map((m) => {
                                    const pct =
                                        m.quotaBytes > 0
                                            ? Math.min(100, Math.round((m.quotaBytesUsed / m.quotaBytes) * 100))
                                            : null;
                                    return (
                                        <div key={m.email} className='flex items-center gap-3'>
                                            <MailAvatar
                                                address={{ name: null, address: m.email }}
                                                className='h-7 w-7'
                                            />
                                            <div className='min-w-0 flex-1'>
                                                <div className='flex items-baseline justify-between gap-2'>
                                                    <span className='min-w-0 truncate text-sm text-foreground/80'>
                                                        {m.email}
                                                    </span>
                                                    <span className='shrink-0 text-xs tabular-nums text-muted-foreground'>
                                                        {pct !== null ? `${pct}%` : formatBytes(m.quotaBytesUsed)}
                                                    </span>
                                                </div>
                                                <UsageBar
                                                    pct={pct ?? 0}
                                                    className='mt-1'
                                                    indeterminate={pct === null}
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </Card>

                    <Card className='p-5'>
                        <h2 className='text-sm font-semibold tracking-tight'>Dominios</h2>
                        <div className='mt-3 divide-y divide-border/60'>
                            {domainRows.length === 0 ? (
                                <p className='py-2 text-sm text-muted-foreground'>
                                    No hay dominios todavía.
                                </p>
                            ) : (
                                domainRows.map((d) => (
                                    <Link
                                        key={d.name}
                                        to={`/domains/${encodeURIComponent(d.name)}`}
                                        className='-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-accent-surface/60'
                                    >
                                        <span className='min-w-0 truncate text-sm font-medium text-foreground'>
                                            {d.name}
                                        </span>
                                        <span className='shrink-0 text-xs tabular-nums text-muted-foreground'>
                                            {d.users} buzón{d.users === 1 ? '' : 'es'} · {d.aliases} alias
                                        </span>
                                    </Link>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                <HealthSection services={services} rspamd={rspamd} />
            </div>
        </PageBody>
    );
};

function HealthSection({
    services,
    rspamd,
}: {
    services: ReturnType<typeof useHealthServices>;
    rspamd: ReturnType<typeof useHealthRspamd>;
}) {
    const serviceList = services.data?.services ?? [];

    return (
        <section className='space-y-4'>
            <div className='flex items-center gap-2'>
                <Activity className='h-4 w-4 text-muted-foreground' />
                <h2 className='text-sm font-semibold tracking-tight'>Estado del servidor</h2>
            </div>

            <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
                {services.loading ? (
                    Array.from({ length: 2 }).map((_, i) => (
                        <Card key={i} className='p-4'>
                            <Skeleton className='h-4 w-24' />
                            <Skeleton className='mt-2 h-3 w-16' />
                        </Card>
                    ))
                ) : serviceList.length === 0 ? (
                    <Card className='col-span-full p-4'>
                        <p className='text-sm text-muted-foreground'>
                            Estado de servicios no disponible.
                        </p>
                    </Card>
                ) : (
                    serviceList.map((svc) => <ServiceCard key={svc.name} svc={svc} />)
                )}
            </div>

            <RspamdCard rspamd={rspamd} />
        </section>
    );
}

function ServiceCard({ svc }: { svc: ServiceStatus }) {
    const up = svc.status === 'up';
    return (
        <Card className='p-4'>
            <div className='flex items-center gap-2'>
                <CircleDot
                    className={cn('h-4 w-4 shrink-0', up ? 'text-emerald-500' : 'text-destructive')}
                />
                <span className='text-sm font-medium capitalize text-foreground'>{svc.name}</span>
            </div>
            <p
                className={cn(
                    'mt-1 text-xs',
                    up ? 'text-muted-foreground' : 'text-destructive',
                )}
            >
                {up ? 'Operativo' : svc.detail ?? 'No disponible'}
            </p>
        </Card>
    );
}

function RspamdCard({ rspamd }: { rspamd: ReturnType<typeof useHealthRspamd> }) {
    if (rspamd.loading) {
        return (
            <Card className='space-y-3 p-5'>
                <Skeleton className='h-4 w-32' />
                <Skeleton className='h-8 w-full' />
            </Card>
        );
    }

    const stats = rspamd.data?.available ? rspamd.data.stats : undefined;

    return (
        <Card className='p-5'>
            <div className='flex items-center gap-2'>
                <ShieldCheck className='h-4 w-4 text-muted-foreground' />
                <h3 className='text-sm font-semibold tracking-tight'>Antispam (rspamd)</h3>
            </div>

            {!stats ? (
                <p className='mt-3 text-sm text-muted-foreground'>
                    Estadísticas no disponibles.
                </p>
            ) : (
                <RspamdStatsGrid stats={stats} />
            )}
        </Card>
    );
}

const ACTION_LABELS: Record<string, string> = {
    no_action: 'Aceptados',
    add_header: 'Marcados',
    greylist: 'Greylist',
    reject: 'Rechazados',
    rewrite_subject: 'Asunto reescrito',
    soft_reject: 'Rechazo suave',
};

function RspamdStatsGrid({ stats }: { stats: RspamdStats }) {
    const actions = stats.actions ?? {};
    return (
        <div className='mt-4 space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
                <Metric label='Analizados' value={stats.scanned ?? 0} />
                <Metric label='Aprendidos' value={stats.learned ?? 0} />
            </div>
            {Object.keys(actions).length > 0 && (
                <div className='space-y-2'>
                    <p className='text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'>
                        Acciones
                    </p>
                    <div className='divide-y divide-border/60'>
                        {Object.entries(actions).map(([key, value]) => (
                            <div key={key} className='flex items-center justify-between py-1.5'>
                                <span className='text-sm text-foreground/80'>
                                    {ACTION_LABELS[key] ?? key}
                                </span>
                                <span className='text-xs tabular-nums text-muted-foreground'>
                                    {value.toLocaleString('es')}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function Metric({ label, value }: { label: string; value: number }) {
    return (
        <div>
            <p className='text-xs text-muted-foreground'>{label}</p>
            <p className='mt-0.5 text-xl font-semibold tabular-nums tracking-tight'>
                {value.toLocaleString('es')}
            </p>
        </div>
    );
}

function Header({ name, role }: { name: string; role?: Role }) {
    const roleLabel = role ? ROLE_LABEL[role] : '';
    return (
        <div>
            <h1 className='text-2xl font-semibold tracking-tight'>Resumen</h1>
            <p className='mt-1 text-sm text-muted-foreground'>
                Hola, {name}
                {roleLabel && ` · ${roleLabel}`}
            </p>
        </div>
    );
}

function Kpi({
    icon: Icon,
    label,
    value,
    hint,
}: {
    icon: LucideIcon;
    label: string;
    value: ReactNode;
    hint?: string;
}) {
    return (
        <Card className='p-4'>
            <div className='flex items-center gap-2 text-muted-foreground'>
                <Icon className='h-4 w-4' />
                <span className='text-sm'>{label}</span>
            </div>
            <p className='mt-2 text-2xl font-semibold tabular-nums tracking-tight'>
                {value}
            </p>
            {hint && <p className='mt-0.5 text-xs text-muted-foreground'>{hint}</p>}
        </Card>
    );
}

function DashboardSkeleton() {
    return (
        <div className='space-y-6'>
            <div>
                <Skeleton className='h-7 w-40' />
                <Skeleton className='mt-2 h-4 w-56' />
            </div>
            <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className='p-4'>
                        <Skeleton className='h-4 w-24' />
                        <Skeleton className='mt-3 h-7 w-16' />
                    </Card>
                ))}
            </div>
            <div className='grid gap-6 lg:grid-cols-2'>
                {Array.from({ length: 2 }).map((_, i) => (
                    <Card key={i} className='space-y-4 p-5'>
                        <Skeleton className='h-4 w-32' />
                        {Array.from({ length: 4 }).map((__, j) => (
                            <Skeleton key={j} className='h-8 w-full' />
                        ))}
                    </Card>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;
