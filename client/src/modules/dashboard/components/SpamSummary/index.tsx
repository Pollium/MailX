import { RspamdStats } from '@/modules/health/contracts/health';

const ACTIONS: Record<string, string> = {
    no_action: 'Entregado',
    add_header: 'Marcado',
    rewrite_subject: 'Asunto marcado',
    greylist: 'En espera',
    soft_reject: 'Aplazado',
    reject: 'Rechazado'
};

const SECONDS_PER_DAY = 86_400;

const SpamSummary = ({ stats }: { stats: RspamdStats }) => {
    const total = Math.max(1, stats.scanned ?? 0);
    const entries = Object.entries(stats.actions).filter(([action]) => action in ACTIONS);

    return (
        <div className='flex flex-col gap-3 px-4 py-4 sm:px-6'>
            {entries.map(([action, count]) => (
                <div key={action} className='flex items-center gap-2.5'>
                    <span className='w-28 text-sm'>{ACTIONS[action]}</span>
                    <span className='h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/[0.07]'>
                        <span className='block h-full rounded-full bg-foreground/60' style={{ width: `${(count / total) * 100}%` }} />
                    </span>
                    <span className='w-14 text-end text-xs tabular-nums text-muted'>{count.toLocaleString('es')}</span>
                </div>
            ))}
            <p className='text-xs text-faint'>
                {(stats.scanned ?? 0).toLocaleString('es')} analizados · {(stats.learned ?? 0).toLocaleString('es')} aprendidos
                {stats.uptime === undefined ? '' : ` · ${Math.floor(stats.uptime / SECONDS_PER_DAY)} días en marcha`}
                {stats.version === undefined ? '' : ` · rspamd ${stats.version}`}
            </p>
        </div>
    );
};

export default SpamSummary;
