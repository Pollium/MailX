import { Skeleton } from '@heroui/react';

const ROW_KEYS = ['a', 'b', 'c', 'd', 'e'] as const;

const DataGridSkeleton = () => (
    <div className='flex flex-col gap-2 rounded-2xl border border-border p-4'>
        {ROW_KEYS.map((key) => <Skeleton key={key} className='h-9 rounded-md' />)}
    </div>
);

export default DataGridSkeleton;
