import { Switch } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface ToggleProps extends Pick<FieldBinding<boolean>, 'name' | 'value' | 'onChange'>{
    label: string;
    hint?: string;
}

const Toggle = ({ label, hint, name, value, onChange }: ToggleProps) => (
    <Switch name={name} isSelected={value} onChange={onChange} className='flex w-full flex-row items-center justify-between gap-4'>
        <span className='flex min-w-0 flex-col gap-0.5'>
            <span className='text-sm text-foreground'>{label}</span>
            {hint === undefined ? null : <span className='text-xs text-muted'>{hint}</span>}
        </span>
        <Switch.Control>
            <Switch.Thumb />
        </Switch.Control>
    </Switch>
);

export default Toggle;
