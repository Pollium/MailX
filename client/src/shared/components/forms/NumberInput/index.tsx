import { Description, FieldError, Label, NumberField } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface NumberInputProps extends FieldBinding<number>{
    label: string;
    hint?: string;
    minValue?: number;
}

const NumberInput = ({ label, hint, minValue, errorMessage, ...binding }: NumberInputProps) => (
    <NumberField {...binding} minValue={minValue} validationBehavior='aria' fullWidth className='flex flex-col gap-1.5'>
        <Label className='text-xs text-muted'>{label}</Label>
        <NumberField.Group className='h-8 grid-cols-1'>
            <NumberField.Input className='text-sm tabular-nums' />
        </NumberField.Group>
        {hint === undefined ? null : <Description className='text-xs text-faint'>{hint}</Description>}
        <FieldError className='text-xs'>{errorMessage}</FieldError>
    </NumberField>
);

export default NumberInput;
