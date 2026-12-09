interface MeterProps{
    used: number;
    total: number;
    label: string;
}

const FULL = 100;
const WARNING = 75;
const DANGER = 90;

const Meter = ({ used, total, label }: MeterProps) => {
    const percent = total <= 0 ? 0 : Math.min(FULL, Math.round((used / total) * FULL));
    const fill = percent >= DANGER ? 'bg-danger' : percent >= WARNING ? 'bg-warning' : 'bg-foreground/60';

    return (
        <span role='meter' aria-label={label} aria-valuemin={0} aria-valuemax={FULL} aria-valuenow={percent} className='block h-1.5 w-full overflow-hidden rounded-full bg-foreground/[0.07]'>
            <span className={`block h-full rounded-full ${fill}`} style={{ width: `${percent}%` }} />
        </span>
    );
};

export default Meter;
