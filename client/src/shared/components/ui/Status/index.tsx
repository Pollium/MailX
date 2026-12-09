export type Tone = 'success' | 'warning' | 'danger' | 'neutral';

const DOTS: Record<Tone, string> = {
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    neutral: 'bg-foreground/20'
};

interface StatusProps{
    tone: Tone;
    label: string;
}

const Status = ({ tone, label }: StatusProps) => (
    <span className='inline-flex shrink-0 items-center gap-1.5 text-xs text-muted'>
        <span className={`size-1.5 rounded-full ${DOTS[tone]}`} aria-hidden='true' />
        {label}
    </span>
);

export default Status;
