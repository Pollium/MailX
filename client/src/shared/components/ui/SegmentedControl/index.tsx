export interface SegmentedOption<T extends string>{
    value: T;
    label: string;
}

interface SegmentedControlProps<T extends string>{
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    label: string;
}

const SegmentedControl = <T extends string>({ options, value, onChange, label }: SegmentedControlProps<T>) => (
    <div role='tablist' aria-label={label} className='flex shrink-0 items-center gap-1'>
        {options.map((option) => (
            <button
                key={option.value}
                type='button'
                role='tab'
                aria-selected={value === option.value}
                onClick={() => onChange(option.value)}
                className={`flex h-6 shrink-0 items-center whitespace-nowrap rounded-md border px-2 text-xs transition-colors ${value === option.value ? 'border-line bg-pressed text-foreground' : 'border-transparent text-muted hover:bg-hover hover:text-foreground'}`}
            >
                {option.label}
            </button>
        ))}
    </div>
);

export default SegmentedControl;
