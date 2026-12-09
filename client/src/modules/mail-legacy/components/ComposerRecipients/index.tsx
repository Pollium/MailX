import * as React from 'react';
import { X } from 'lucide-react';
import { parseEmails } from '@/modules/mail-legacy/utils/composerUtils';

interface RecipientFieldProps {
    label: string;
    chips: string[];
    input: string;
    onInput: (value: string) => void;
    onCommit: () => void;
    onRemove: (index: number) => void;
    trailing?: React.ReactNode;
}

function RecipientField({
    label,
    chips,
    input,
    onInput,
    onCommit,
    onRemove,
    trailing,
}: RecipientFieldProps) {
    return (
        <div className='flex items-center gap-2 border-b py-1.5'>
            <span className='w-10 shrink-0 text-xs font-medium text-muted-foreground'>
                {label}
            </span>
            <div className='flex min-w-0 flex-1 flex-wrap items-center gap-1.5'>
                {chips.map((chip, i) => (
                    <span
                        key={`${chip}-${i}`}
                        className='inline-flex items-center gap-1 rounded-full bg-secondary py-0.5 pl-2.5 pr-1 text-xs font-medium text-secondary-foreground'
                    >
                        {chip}
                        <button
                            type='button'
                            aria-label={`Quitar ${chip}`}
                            onClick={() => onRemove(i)}
                            className='rounded-full p-0.5 hover:bg-background/60'
                        >
                            <X className='h-3 w-3' />
                        </button>
                    </span>
                ))}
                <input
                    value={input}
                    onChange={(e) => onInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
                            if (input.trim()) {
                                e.preventDefault();
                                onCommit();
                            }
                        } else if (e.key === 'Backspace' && !input && chips.length > 0) {
                            onRemove(chips.length - 1);
                        }
                    }}
                    onBlur={() => input.trim() && onCommit()}
                    className='h-7 min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground'
                    placeholder={chips.length === 0 ? 'destinatario@dominio.com' : ''}
                />
            </div>
            {trailing}
        </div>
    );
}

interface ComposerRecipientsProps {
    toChips: string[];
    ccChips: string[];
    bccChips: string[];
    setToChips: React.Dispatch<React.SetStateAction<string[]>>;
    setCcChips: React.Dispatch<React.SetStateAction<string[]>>;
    setBccChips: React.Dispatch<React.SetStateAction<string[]>>;
    toInput: string;
    ccInput: string;
    bccInput: string;
    setToInput: (v: string) => void;
    setCcInput: (v: string) => void;
    setBccInput: (v: string) => void;
    showCc: boolean;
    onShowCc: () => void;
}

export function ComposerRecipients({
    toChips,
    ccChips,
    bccChips,
    setToChips,
    setCcChips,
    setBccChips,
    toInput,
    ccInput,
    bccInput,
    setToInput,
    setCcInput,
    setBccInput,
    showCc,
    onShowCc,
}: ComposerRecipientsProps) {
    const commit = (
        input: string,
        setInput: (v: string) => void,
        setChips: React.Dispatch<React.SetStateAction<string[]>>,
    ) => {
        const parsed = parseEmails(input);
        if (parsed.length > 0) {
            setChips((prev) => Array.from(new Set([...prev, ...parsed])));
        }
        setInput('');
    };

    return (
        <>
            <RecipientField
                label='Para'
                chips={toChips}
                input={toInput}
                onInput={setToInput}
                onCommit={() => commit(toInput, setToInput, setToChips)}
                onRemove={(i) =>
                    setToChips((prev) => prev.filter((_, idx) => idx !== i))
                }
                trailing={
                    !showCc ? (
                        <button
                            type='button'
                            onClick={onShowCc}
                            className='text-xs font-medium text-muted-foreground hover:text-foreground'
                        >
                            CC/CCO
                        </button>
                    ) : null
                }
            />
            {showCc && (
                <>
                    <RecipientField
                        label='CC'
                        chips={ccChips}
                        input={ccInput}
                        onInput={setCcInput}
                        onCommit={() => commit(ccInput, setCcInput, setCcChips)}
                        onRemove={(i) =>
                            setCcChips((prev) => prev.filter((_, idx) => idx !== i))
                        }
                    />
                    <RecipientField
                        label='CCO'
                        chips={bccChips}
                        input={bccInput}
                        onInput={setBccInput}
                        onCommit={() => commit(bccInput, setBccInput, setBccChips)}
                        onRemove={(i) =>
                            setBccChips((prev) => prev.filter((_, idx) => idx !== i))
                        }
                    />
                </>
            )}
        </>
    );
}
