import { Description, FieldError, Input, Label, TextField } from '@heroui/react';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';
import { Eye, EyeOff } from 'lucide-react';
import { KeyboardEvent, useState } from 'react';

interface PasswordInputProps extends FieldBinding<string>{
    label: string;
    autoComplete?: string;
    autoFocus?: boolean;
    size?: 'md' | 'lg';
}

const HEIGHTS = { md: 'h-8', lg: 'h-10' } as const;

const PasswordInput = ({ label, autoComplete, autoFocus, size = 'md', errorMessage, ...binding }: PasswordInputProps) => {
    const [isVisible, setVisible] = useState(false);
    const [isCapsLock, setCapsLock] = useState(false);
    const Icon = isVisible ? EyeOff : Eye;

    const readCapsLock = (event: KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState('CapsLock'));

    return (
        <TextField {...binding} type={isVisible ? 'text' : 'password'} validationBehavior='aria' fullWidth className='flex flex-col gap-1.5'>
            <Label className='text-xs text-muted'>{label}</Label>
            <div className='relative'>
                <Input autoComplete={autoComplete} autoFocus={autoFocus} onKeyDown={readCapsLock} onKeyUp={readCapsLock} className={`${HEIGHTS[size]} w-full pe-10 text-sm`} />
                <button
                    type='button'
                    aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    aria-pressed={isVisible}
                    onClick={() => setVisible(!isVisible)}
                    className='absolute inset-y-0 end-0 grid w-10 place-items-center rounded-e-[inherit] text-muted transition-colors hover:text-foreground'
                >
                    <Icon className='size-4' aria-hidden='true' />
                </button>
            </div>
            {isCapsLock ? <Description className='text-xs text-warning'>Bloq Mayús está activado.</Description> : null}
            <FieldError className='text-xs'>{errorMessage}</FieldError>
        </TextField>
    );
};

export default PasswordInput;
