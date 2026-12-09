import { Description, FieldError, Input, Label, TextField } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';

interface TextInputProps extends FieldBinding<string>{
    label: string;
    type?: 'text' | 'email' | 'password' | 'url' | 'date';
    placeholder?: string;
    hint?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    isReadOnly?: boolean;
}

const TextInput = ({ label, type = 'text', placeholder, hint, autoComplete, autoFocus, isReadOnly = false, errorMessage, ...binding }: TextInputProps) => (
    <TextField {...binding} type={type} isReadOnly={isReadOnly} validationBehavior='aria' fullWidth className='flex flex-col gap-1.5'>
        <Label className='text-xs text-muted'>{label}</Label>
        <Input placeholder={placeholder} autoComplete={autoComplete} autoFocus={autoFocus} className={`h-8 text-sm ${isReadOnly ? 'text-muted' : ''}`} />
        {hint === undefined ? null : <Description className='text-xs text-faint'>{hint}</Description>}
        <FieldError className='text-xs'>{errorMessage}</FieldError>
    </TextField>
);

export default TextInput;
