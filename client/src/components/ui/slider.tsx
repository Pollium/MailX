import * as React from 'react';

import { cn } from '@/lib/utils';

interface SliderProps
    extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
    value: number;
    onValueChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
    ({ className, value, onValueChange, min = 0, max = 100, step = 1, ...props }, ref) => {
        const pct = ((value - min) / (max - min)) * 100;
        return (
            <span className={cn('relative flex h-5 w-full items-center', className)}>
                {}
                <span className="absolute h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <span
                        className="absolute inset-y-0 left-0 rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                    />
                </span>
                <input
                    ref={ref}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onValueChange(Number(e.target.value))}
                    className="slider-input relative z-10 h-5 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none"
                    {...props}
                />
            </span>
        );
    },
);
Slider.displayName = 'Slider';

export { Slider };
