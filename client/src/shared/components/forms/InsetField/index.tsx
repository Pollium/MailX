import { FieldBinding } from '@pollium/readable-react/forms/useForm';
import { ReactNode, useId } from 'react';

interface InsetFieldProps extends FieldBinding<string>{
    label: string;
    type?: 'text' | 'email' | 'password';
    placeholder?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    below?: ReactNode;
}

const InsetField = ({ label, type = 'text', placeholder, autoComplete, autoFocus, below = null, name, value, onChange, onBlur, isInvalid, errorMessage }: InsetFieldProps) => {
    const id = useId();

    return (
        <div className='flex flex-col px-4'>
            <div className='flex min-h-11 items-center gap-4'>
                <label htmlFor={id} className='w-28 shrink-0 text-sm text-foreground sm:w-36'>{label}</label>
                <input
                    id={id}
                    name={name}
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    autoFocus={autoFocus}
                    aria-invalid={isInvalid}
                    aria-describedby={isInvalid ? `${id}-error` : undefined}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                    className='h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-faint'
                />
            </div>
            {isInvalid ? <p id={`${id}-error`} className='pb-2.5 text-xs text-danger sm:ps-40'>{errorMessage}</p> : null}
            {below === null ? null : <div className='pb-3 sm:ps-40'>{below}</div>}
        </div>
    );
};

export default InsetField;
