import { Skeleton } from '@/components/ui/skeleton';
import { UsageBar } from '@/components/ui/usage-bar';
import { useMySettings } from '@/features/settings/api';
import { formatBytes } from '@/features/mail/utils';

export function QuotaBar() {
    const { data, isLoading } = useMySettings();

    if (isLoading) {
        return (
            <div className="border-t px-3 py-2.5">
                <Skeleton className="h-3 w-32 rounded" />
                <Skeleton className="mt-1.5 h-1.5 w-full rounded-full" />
            </div>
        );
    }

    if (!data) return null;

    const { quotaBytes, quotaBytesUsed } = data;
    const used = formatBytes(quotaBytesUsed);

    if (quotaBytes <= 0) {
        return (
            <div className="border-t px-3 py-2.5">
                <p className="text-[11px] text-muted-foreground">
                    {used} usado · sin límite
                </p>
            </div>
        );
    }

    const pct = Math.min(100, Math.round((quotaBytesUsed / quotaBytes) * 100));
    const total = formatBytes(quotaBytes);

    return (
        <div className="border-t px-3 py-2.5">
            <p className="mb-1.5 text-[11px] text-muted-foreground tabular-nums">
                {used} de {total} ({pct}%)
            </p>
            <UsageBar
                pct={pct}
                thresholds="three"
                ariaLabel={`Almacenamiento usado: ${used} de ${total}, ${pct} por ciento`}
            />
        </div>
    );
}
