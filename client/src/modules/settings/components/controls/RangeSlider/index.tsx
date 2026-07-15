import { Slider } from '@heroui/react';

// Envoltura sobre el Slider compuesto de HeroUI (Track/Fill/Thumb) para un único
// valor numérico, equivalente al Slider de la versión anterior.
interface RangeSliderProps {
    value: number;
    onChange: (value: number) => void;
    minValue?: number;
    maxValue?: number;
    isDisabled?: boolean;
    'aria-label': string;
    className?: string;
}

export const RangeSlider = ({
    value,
    onChange,
    minValue = 0,
    maxValue = 100,
    isDisabled,
    'aria-label': ariaLabel,
    className,
}: RangeSliderProps) => (
    <Slider
        value={value}
        onChange={(next) => onChange(Array.isArray(next) ? (next[0] ?? 0) : next)}
        minValue={minValue}
        maxValue={maxValue}
        isDisabled={isDisabled}
        className={className}
    >
        <Slider.Track>
            <Slider.Fill />
            <Slider.Thumb aria-label={ariaLabel} />
        </Slider.Track>
    </Slider>
);
