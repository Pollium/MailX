const STRENGTH_LABELS = [
    'Muy débil',
    'Débil',
    'Aceptable',
    'Buena',
    'Fuerte'
] as const;

const STRENGTH_COLORS = [
    'bg-danger',
    'bg-danger',
    'bg-warning',
    'bg-success',
    'bg-success'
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

const SEGMENTS = 4;

const PasswordStrength = ({ password }: { password: string }) => {
    if(password === '') return null;

    const score = getPasswordScore(password);
    const label = STRENGTH_LABELS[score];

    return (
        <div className='flex items-center gap-2'>
            <div role='meter' aria-valuemin={0} aria-valuemax={SEGMENTS} aria-valuenow={score} aria-label={`Fortaleza de la contraseña: ${label}`} className='flex flex-1 gap-1'>
                {Array.from({ length: SEGMENTS }, (_, segment) => (
                    <span key={segment} className={`h-1 flex-1 rounded-full ${segment < Math.max(score, 1) ? STRENGTH_COLORS[score] : 'bg-foreground/[0.07]'}`} />
                ))}
            </div>
            <span className='w-20 text-end text-xs text-muted'>{label}</span>
        </div>
    );
};

export default PasswordStrength;
