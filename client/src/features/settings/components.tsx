import * as React from 'react';

import { cn } from '@/lib/utils';

export function SettingsHeader({
    title,
    description,
}: {
    title: string;
    description?: string;
}) {
    return (
        <div className="mb-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
                {title}
            </h2>
            {description && (
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            )}
        </div>
    );
}

export function SettingRow({
    label,
    description,
    htmlFor,
    control,
    children,
    className,
    align = 'center',
}: {
    label: React.ReactNode;
    description?: React.ReactNode;
    htmlFor?: string;
    control?: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
    align?: 'center' | 'start';
}) {
    return (
        <div className={cn('py-4', className)}>
            <div
                className={cn(
                    'flex justify-between gap-4',
                    align === 'center' ? 'items-center' : 'items-start',
                )}
            >
                <div className="min-w-0 space-y-0.5">
                    <label
                        htmlFor={htmlFor}
                        className="block text-sm font-medium text-foreground"
                    >
                        {label}
                    </label>
                    {description && (
                        <p className="text-sm text-muted-foreground">{description}</p>
                    )}
                </div>
                {control && <div className="shrink-0">{control}</div>}
            </div>
            {children && <div className="mt-3">{children}</div>}
        </div>
    );
}

export function SettingList({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('divide-y divide-border rounded-xl border bg-card px-5', className)}>
            {children}
        </div>
    );
}
