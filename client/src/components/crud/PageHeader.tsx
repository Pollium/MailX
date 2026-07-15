import * as React from 'react';

import { Button } from '@/components/ui/button';

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {description && (
                    <p className="text-sm text-muted-foreground">{description}</p>
                )}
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
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
}) {
    return (
        <Button onClick={onClick}>
            <Icon className="h-4 w-4" />
            {label}
        </Button>
    );
}
