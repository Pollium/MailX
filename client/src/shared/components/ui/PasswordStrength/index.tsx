import { cn } from '@/shared/utils/cn';

const STRENGTH_LABELS = [
    'Muy débil',
    'Débil',
    'Aceptable',
    'Buena',
    'Fuerte'
] as const;

const STRENGTH_COLORS = [
    'bg-red-500',
    'bg-red-500',
    'bg-amber-500',
    'bg-green-500',
    'bg-green-500'
] as const;

const STRENGTH_TEXT_COLORS = [
    'text-red-500',
    'text-red-500',
    'text-amber-500',
    'text-green-500',
    'text-green-500'
] as const;

const isSequential = (value: string): boolean => {
    if (value.length < 3) return false;
    let ascending = true;
    let descending = true;
    for (let i = 1; i < value.length; i += 1) {
        const diff = value.charCodeAt(i) - value.charCodeAt(i - 1);
        if (diff !== 1) ascending = false;
        if (diff !== -1) descending = false;
    }
    return ascending || descending;
};

export const getPasswordScore = (password: string): number => {
    if (!password) return 0;

    let score = 0;

    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;

    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    if (hasLower && hasUpper) score += 1;
    if (hasDigit) score += 1;
    if (hasSymbol) score += 1;

    const allSame = /^(.)\1*$/.test(password);
    if (allSame || isSequential(password)) {
        score = Math.min(score, 1);
    }

    return Math.min(score, 4);
};

interface PasswordStrengthProps {
    password: string;
    className?: string;
}

export const PasswordStrength = ({ password, className }: PasswordStrengthProps) => {
    if (!password) return null;

    const score = getPasswordScore(password);
    const filled = Math.max(score, 1);
    const label = STRENGTH_LABELS[score];
    const barColor = STRENGTH_COLORS[score];
    const textColor = STRENGTH_TEXT_COLORS[score];

    return (
        <div className={cn('space-y-1.5', className)}>
            <div
                className='flex gap-1'
                role='meter'
                aria-valuemin={0}
                aria-valuemax={4}
                aria-valuenow={score}
                aria-label={`Fortaleza de la contraseña: ${label}`}
            >
                {Array.from({ length: 4 }, (_, i) => (
                    <span
                        key={i}
                        className={cn(
                            'h-1.5 flex-1 rounded-full transition-colors',
                            i < filled ? barColor : 'bg-muted-surface'
                        )}
                    />
                ))}
            </div>
            <p className={cn('text-xs font-medium', textColor)}>{label}</p>
        </div>
    );
};
