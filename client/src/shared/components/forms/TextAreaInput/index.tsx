import { FieldError, Label, TextArea, TextField } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface TextAreaInputProps extends FieldBinding<string>{
    label: string;
    placeholder?: string;
}

const ROWS = 5;

const TextAreaInput = ({ label, placeholder, errorMessage, ...binding }: TextAreaInputProps) => (
    <TextField {...binding} validationBehavior='aria' fullWidth className='flex flex-col gap-1.5'>
        <Label className='text-xs text-muted'>{label}</Label>
        <TextArea placeholder={placeholder} rows={ROWS} className='text-sm' />
        <FieldError className='text-xs'>{errorMessage}</FieldError>
    </TextField>
);

export default TextAreaInput;
