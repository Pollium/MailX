import { Switch } from '@heroui/react';

// Envoltura sobre el Switch compuesto de HeroUI (Content/Control/Thumb) para
// exponer una API booleana simple, equivalente al Switch de la versión anterior.
interface ToggleSwitchProps {
    isSelected: boolean;
    onChange: (value: boolean) => void;
    isDisabled?: boolean;
    'aria-label'?: string;
}

export const ToggleSwitch = ({
    isSelected,
    onChange,
    isDisabled,
    'aria-label': ariaLabel,
}: ToggleSwitchProps) => (
    <Switch
        isSelected={isSelected}
        onChange={onChange}
        isDisabled={isDisabled}
        aria-label={ariaLabel}
    >
        <Switch.Content>
            <Switch.Control>
                <Switch.Thumb />
            </Switch.Control>
        </Switch.Content>
    </Switch>
);
