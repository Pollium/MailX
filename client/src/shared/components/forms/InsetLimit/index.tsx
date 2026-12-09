import { FieldBinding } from '@pollium/readable-react/forms/useForm';
import { useId } from 'react';

interface InsetLimitProps extends FieldBinding<number>{
    label: string;
    unlimited: number;
    scale?: number;
    unit?: string;
}

const DIGITS = /\D/g;

const InsetLimit = ({ label, unlimited, scale = 1, unit, name, value, onChange, onBlur, isInvalid, errorMessage }: InsetLimitProps) => {
    const id = useId();
    const shown = value === unlimited ? '' : String(Math.round(value / scale));

    const change = (raw: string) => {
        const digits = raw.replace(DIGITS, '');
        onChange(digits === '' ? unlimited : Number(digits) * scale);
    };

    return (
        <div className='flex flex-col px-4'>
            <div className='flex min-h-11 items-center gap-4'>
                <label htmlFor={id} className='w-28 shrink-0 text-sm text-foreground sm:w-36'>{label}</label>
                <input
                    id={id}
                    name={name}
                    inputMode='numeric'
                    value={shown}
                    placeholder='Sin límite'
                    aria-invalid={isInvalid}
                    onChange={(event) => change(event.target.value)}
                    onBlur={onBlur}
                    className='h-11 min-w-0 flex-1 bg-transparent text-sm tabular-nums text-foreground outline-none placeholder:text-faint'
                />
                {unit === undefined || shown === '' ? null : <span className='shrink-0 text-sm text-muted'>{unit}</span>}
            </div>
            {isInvalid ? <p className='pb-2.5 text-xs text-danger sm:ps-40'>{errorMessage}</p> : null}
        </div>
    );
};

export default InsetLimit;
