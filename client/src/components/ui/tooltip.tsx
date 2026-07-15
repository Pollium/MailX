import * as React from 'react';

import { cn } from '@/lib/utils';

interface TooltipProps {
    label: React.ReactNode;
    side?: 'top' | 'bottom';
    children: React.ReactNode;
}

function Tooltip({ label, side = 'top', children }: TooltipProps) {
    return (
        <span className="group/tt relative inline-flex">
            {children}
            <span
                role="tooltip"
                className={cn(
                    'pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 scale-95 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-all duration-150 group-hover/tt:scale-100 group-hover/tt:opacity-100 group-focus-within/tt:scale-100 group-focus-within/tt:opacity-100',
                    side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
                )}
            >
                {label}
            </span>
        </span>
    );
}

export { Tooltip };
