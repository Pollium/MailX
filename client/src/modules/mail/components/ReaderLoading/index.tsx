const ReaderLoading = () => (
    <div aria-busy='true' aria-label='Cargando' className='flex flex-col gap-3'>
        <span className='h-11 animate-pulse rounded-lg bg-pressed/60' />
        <span className='h-64 animate-pulse rounded-lg bg-pressed/60' />
    </div>
);

export default ReaderLoading;
