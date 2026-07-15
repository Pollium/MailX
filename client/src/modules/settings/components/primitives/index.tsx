import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

// Primitivas de presentación de los ajustes (port de features/settings/components.tsx).

export const SettingsHeader = ({
    title,
    description,
}: {
    title: string;
    description?: string;
}) => (
    <div className='mb-6'>
        <h2 className='text-lg font-semibold tracking-tight text-foreground'>{title}</h2>
        {description && <p className='mt-1 text-sm text-muted-foreground'>{description}</p>}
    </div>
);

export const SettingRow = ({
    label,
    description,
    htmlFor,
    control,
    children,
    className,
    align = 'center',
}: {
    label: ReactNode;
    description?: ReactNode;
    htmlFor?: string;
    control?: ReactNode;
    children?: ReactNode;
    className?: string;
    align?: 'center' | 'start';
}) => (
    <div className={cn('py-4', className)}>
        <div
            className={cn(
                'flex justify-between gap-4',
                align === 'center' ? 'items-center' : 'items-start',
            )}
        >
            <div className='min-w-0 space-y-0.5'>
                <label htmlFor={htmlFor} className='block text-sm font-medium text-foreground'>
                    {label}
                </label>
                {description && <p className='text-sm text-muted-foreground'>{description}</p>}
            </div>
            {control && <div className='shrink-0'>{control}</div>}
        </div>
        {children && <div className='mt-3'>{children}</div>}
    </div>
);

export const SettingList = ({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) => (
    <div className={cn('divide-y divide-border rounded-xl border bg-card px-5', className)}>
        {children}
    </div>
);
