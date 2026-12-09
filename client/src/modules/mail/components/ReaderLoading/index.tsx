const ReaderLoading = () => (
    <div aria-busy='true' aria-label='Cargando' className='flex flex-col gap-3'>
        <span className='h-12 animate-pulse rounded-xl bg-pressed/60' />
        <span className='h-72 animate-pulse rounded-xl bg-pressed/60' />
    </div>
);

export default ReaderLoading;
