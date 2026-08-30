import { cn } from '@/shared/utils/cn';

interface UsageBarProps {
    pct: number;
    height?: 'thin' | 'thick';
    thresholds?: 'two' | 'three';
    indeterminate?: boolean;
    ariaLabel?: string;
    className?: string;
}

export const UsageBar = ({
    pct,
    height = 'thin',
    thresholds = 'two',
    indeterminate,
    ariaLabel,
    className
}: UsageBarProps) => {
    const fill = (() => {
        if (thresholds === 'three') {
            if (pct > 90) return 'bg-destructive';
            if (pct >= 75) return 'bg-amber-500';
            return 'bg-primary';
        }
        return pct >= 90 ? 'bg-destructive' : 'bg-primary';
    })();

    const trackHeight = height === 'thick' ? 'h-2' : 'h-1.5';
    const a11y = ariaLabel
        ? {
              role: 'progressbar' as const,
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': pct,
              'aria-label': ariaLabel
          }
        : {};

    return (
        <div
            className={cn(
                trackHeight,
                'w-full overflow-hidden rounded-full bg-muted-surface',
                className
            )}
            {...a11y}
        >
            {!indeterminate && (
                <div
                    className={cn('h-full rounded-full transition-all', fill)}
                    style={{ width: `${pct}%` }}
                />
            )}
        </div>
    );
};
