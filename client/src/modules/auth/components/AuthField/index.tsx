import { FieldError, Input, Label, TextField } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';
import { ReactNode } from 'react';

interface AuthFieldProps extends FieldBinding<string>{
    label: string;
    labelAside?: ReactNode;
    type?: 'email' | 'password' | 'text';
    placeholder?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    isDisabled?: boolean;
}

const AuthField = ({ label, labelAside, type = 'text', placeholder, autoComplete, autoFocus, isDisabled = false, errorMessage, ...binding }: AuthFieldProps) => (
    <TextField {...binding} type={type} isDisabled={isDisabled} validationBehavior='aria' fullWidth>
        {labelAside === undefined ? <Label>{label}</Label> : (
            <div className='flex items-baseline justify-between gap-3'>
                <Label>{label}</Label>
                {labelAside}
            </div>
        )}
        <Input placeholder={placeholder} autoComplete={autoComplete} autoFocus={autoFocus} />
        <FieldError>{errorMessage}</FieldError>
    </TextField>
);

export default AuthField;
