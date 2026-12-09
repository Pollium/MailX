interface StatProps{
    label: string;
    value: string;
    note: string;
}

const Stat = ({ label, value, note }: StatProps) => (
    <div className='flex flex-col gap-1 border-b border-e border-line px-4 py-4 sm:px-6 md:border-b-0 md:last:border-e-0'>
        <span className='text-xs text-muted'>{label}</span>
        <span className='text-2xl font-medium tracking-tight tabular-nums'>{value}</span>
        <span className='text-xs text-faint'>{note}</span>
    </div>
);

export default Stat;
