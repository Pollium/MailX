import { LucideIcon } from 'lucide-react';

interface ToolProps{
    icon?: LucideIcon;
    label?: string;
    hint?: string;
    tone?: 'ghost' | 'outline' | 'solid' | 'danger';
    type?: 'button' | 'submit';
    isDisabled?: boolean;
    iconClassName?: string;
    onPress?: () => void;
}

const TONES = {
    ghost: 'text-muted hover:bg-hover hover:text-foreground',
    outline: 'border border-line text-foreground hover:bg-hover',
    solid: 'bg-foreground font-medium text-panel hover:opacity-90',
    danger: 'bg-danger font-medium text-danger-foreground hover:opacity-90'
} as const;

const Tool = ({ icon: Icon, label = '', hint = '', tone = 'ghost', type = 'button', isDisabled = false, iconClassName = '', onPress }: ToolProps) => (
    <button
        type={type}
        onClick={onPress}
        disabled={isDisabled}
        aria-label={label === '' ? hint : undefined}
        title={hint === '' ? undefined : hint}
        className={`flex h-7 shrink-0 items-center gap-1.5 rounded-md text-sm transition-colors disabled:pointer-events-none disabled:opacity-50 ${label === '' ? 'w-7 justify-center' : 'px-2'} ${TONES[tone]}`}
    >
        {Icon === undefined ? null : <Icon className={`size-4 ${iconClassName}`} aria-hidden='true' />}
        {label === '' ? null : <span>{label}</span>}
    </button>
);

export default Tool;
