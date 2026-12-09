const ROWS = 6;
const WIDTHS = ['w-40', 'w-56', 'w-32', 'w-48', 'w-36', 'w-52'];

const RowsLoading = () => (
    <div aria-busy='true' aria-label='Cargando'>
        {Array.from({ length: ROWS }, (_, row) => (
            <div key={row} className='flex h-(--row-height) items-center gap-3 border-b border-line/60 px-3 sm:px-4'>
                <span className={`h-2.5 animate-pulse rounded-full bg-pressed ${WIDTHS[row]}`} />
            </div>
        ))}
    </div>
);

export default RowsLoading;
