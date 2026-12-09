import { FieldError, Label, ListBox, Select } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

export interface SelectOption{
    value: string;
    label: string;
}

interface SelectInputProps extends FieldBinding<string>{
    label: string;
    options: SelectOption[];
}

const SelectInput = ({ label, options, name, value, onChange, onBlur, isInvalid, errorMessage }: SelectInputProps) => (
    <Select name={name} value={value} onChange={(key) => onChange(String(key ?? ''))} onBlur={onBlur} isInvalid={isInvalid} validationBehavior='aria' fullWidth className='flex flex-col gap-1.5'>
        <Label className='text-xs text-muted'>{label}</Label>
        <Select.Trigger className='h-8 text-sm'>
            <Select.Value />
            <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
            <ListBox>
                {options.map((option) => (
                    <ListBox.Item key={option.value} id={option.value} textValue={option.label} className='h-8 rounded-md px-2 text-sm'>
                        {option.label}
                    </ListBox.Item>
                ))}
            </ListBox>
        </Select.Popover>
        <FieldError className='text-xs'>{errorMessage}</FieldError>
    </Select>
);

export default SelectInput;
