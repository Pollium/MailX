import { Button } from '@heroui/react';
import type { ComponentType, ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
    return (
        <div className='flex items-center justify-between'>
            <div>
                <h1 className='text-2xl font-semibold tracking-tight'>{title}</h1>
                {description && <p className='text-sm text-muted-foreground'>{description}</p>}
            </div>
            {action}
        </div>
    );
}

export function PageHeaderAction({
    icon: Icon,
    label,
    onClick,
}: {
    icon: ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
}) {
    return (
        <Button onPress={onClick}>
            <Icon className='size-4' />
            {label}
        </Button>
    );
}
