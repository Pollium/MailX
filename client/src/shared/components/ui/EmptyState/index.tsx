import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

export const EmptyState = ({
    icon: Icon,
    title,
    description,
    action,
    className
}: EmptyStateProps) => (
    <div
        className={cn(
            'flex flex-col items-center justify-center gap-3 px-6 py-12 text-center',
            className
        )}
    >
        {Icon && (
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-muted-surface text-muted-foreground'>
                <Icon className='h-6 w-6' />
            </div>
        )}
        <div className='space-y-1'>
            <p className='font-medium'>{title}</p>
            {description && (
                <p className='text-sm text-muted-foreground'>{description}</p>
            )}
        </div>
        {action && <div className='mt-1'>{action}</div>}
    </div>
);
