import type { Key, ReactNode } from 'react';
import { Tabs } from '@heroui/react';

export interface SegmentedOption<T extends string> {
    value: T;
    label: ReactNode;
    ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    label?: string;
    className?: string;
}

export const SegmentedControl = <T extends string>({
    options,
    value,
    onChange,
    label = 'Opciones',
    className
}: SegmentedControlProps<T>) => (
    <Tabs
        selectedKey={value}
        onSelectionChange={(key: Key) => onChange(String(key) as T)}
        className={className}
    >
        <Tabs.List aria-label={label}>
            {options.map((opt) => (
                <Tabs.Tab key={opt.value} id={opt.value} aria-label={opt.ariaLabel}>
                    {opt.label}
                </Tabs.Tab>
            ))}
        </Tabs.List>
    </Tabs>
);
