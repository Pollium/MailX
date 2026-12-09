import Keys from '@/shared/components/ui/Keys';
import { Search } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface SearchBoxProps{
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

const isTyping = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

const SearchBox = ({ value, onChange, placeholder = 'Buscar' }: SearchBoxProps) => {
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if(event.key !== '/' || isTyping(event.target) || document.querySelector('[aria-modal="true"]') !== null) return;
            event.preventDefault();
            input.current?.focus();
        };
        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
        <label className='hidden h-7 w-52 items-center gap-2 rounded-md border border-line px-2 text-muted focus-within:border-foreground/25 md:flex'>
            <Search className='size-3.5 shrink-0' aria-hidden='true' />
            <input
                ref={input}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={(event) => {
                    if(event.key === 'Escape') event.currentTarget.blur();
                }}
                aria-label={placeholder}
                placeholder={placeholder}
                className='min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-faint'
            />
            <Keys keys={['/']} />
        </label>
    );
};

export default SearchBox;
