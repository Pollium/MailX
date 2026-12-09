import { mergeEmails } from '@/modules/mail/utils/composer';
import { FieldBinding } from '@pollium/readable-react/forms/useForm';
import { X } from 'lucide-react';
import { KeyboardEvent, ReactNode, useState } from 'react';

interface RecipientFieldProps extends FieldBinding<string[]>{
    label: string;
    trailing?: ReactNode;
    autoFocus?: boolean;
}

const SEPARATORS = [',', ';', ' '];

const RecipientField = ({ label, value, onChange, onBlur, isInvalid, errorMessage, trailing = null, autoFocus = false }: RecipientFieldProps) => {
    const [text, setText] = useState('');

    const commit = () => {
        if(text.trim() === '') return;
        onChange(mergeEmails(value, text));
        setText('');
    };

    const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
        const isSend = event.key === 'Enter' && (event.metaKey || event.ctrlKey);
        if(isSend) return commit();
        if(event.key === 'Enter' || (SEPARATORS.includes(event.key) && text.trim() !== '')){
            event.preventDefault();
            commit();
        }
        if(event.key === 'Backspace' && text === '' && value.length > 0) onChange(value.slice(0, -1));
    };

    return (
        <div className='border-b border-line'>
            <div className='flex min-h-9 items-center gap-2 px-3'>
                <span className='w-10 shrink-0 text-xs text-muted'>{label}</span>
                <div className='flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1'>
                    {value.map((address) => (
                        <span key={address} className='inline-flex h-6 max-w-full items-center gap-1 rounded-md bg-pressed pe-1 ps-2 text-xs'>
                            <span className='truncate'>{address}</span>
                            <button type='button' aria-label={`Quitar ${address}`} onClick={() => onChange(value.filter((item) => item !== address))} className='grid size-4 place-items-center rounded-sm text-muted hover:text-foreground'>
                                <X className='size-3' aria-hidden='true' />
                            </button>
                        </span>
                    ))}
                    <input
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        onKeyDown={onKey}
                        onBlur={() => {
                            commit();
                            onBlur();
                        }}
                        autoFocus={autoFocus}
                        aria-label={label}
                        aria-invalid={isInvalid}
                        className='h-7 min-w-32 flex-1 bg-transparent text-sm outline-none'
                    />
                </div>
                {trailing}
            </div>
            {errorMessage === undefined ? null : <p className='pb-1.5 ps-15 text-xs text-danger'>{errorMessage}</p>}
        </div>
    );
};

export default RecipientField;
