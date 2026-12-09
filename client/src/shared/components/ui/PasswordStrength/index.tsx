import { passwordScore } from '@/shared/utils/password';

const LABELS = ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Fuerte'] as const;

const COLORS = ['bg-danger', 'bg-danger', 'bg-warning', 'bg-success', 'bg-success'] as const;

const SEGMENTS = 4;

const PasswordStrength = ({ password }: { password: string }) => {
    if(password === '') return null;

    const score = passwordScore(password);
    const label = LABELS[score];

    return (
        <div className='flex items-center gap-2'>
            <div role='meter' aria-valuemin={0} aria-valuemax={SEGMENTS} aria-valuenow={score} aria-label={`Fortaleza de la contraseña: ${label}`} className='flex flex-1 gap-1'>
                {Array.from({ length: SEGMENTS }, (_, segment) => (
                    <span key={segment} className={`h-1 flex-1 rounded-full ${segment < Math.max(score, 1) ? COLORS[score] : 'bg-foreground/[0.07]'}`} />
                ))}
            </div>
            <span className='w-20 text-end text-xs text-muted'>{label}</span>
        </div>
    );
};

export default PasswordStrength;
