import { Spinner } from '@heroui/react';
import { ApiError } from '@/shared/services/ApiError';
import { DataTable } from '@/shared/components/data/DataTable';
import type { ReactNode } from 'react';
import type { ColumnDef } from '@/shared/contracts/table';

interface ResourceListStateProps<T> {
    loading: boolean;
    error: unknown;
    data: T[] | undefined;
    columns: ColumnDef<T>[];
    getRowKey: (row: T) => string | number;
    emptyState: ReactNode;
    errorFallback: string;
    searchPlaceholder?: string;
    searchAccessor?: (row: T) => string;
}

export function ResourceListState<T>({
    loading,
    error,
    data,
    columns,
    getRowKey,
    emptyState,
    errorFallback,
    searchPlaceholder,
    searchAccessor,
}: ResourceListStateProps<T>) {
    if (loading) {
        return (
            <div className='flex h-40 items-center justify-center'>
                <Spinner />
            </div>
        );
    }

    if (error) {
        const message = error instanceof ApiError ? error.message : errorFallback;
        return (
            <div className='rounded-md border border-destructive/50 p-4 text-sm text-destructive'>
                {message}
            </div>
        );
    }

    return (
        <DataTable
            columns={columns}
            data={data ?? []}
            getRowKey={getRowKey}
            emptyState={emptyState}
            searchPlaceholder={searchPlaceholder}
            searchAccessor={searchAccessor}
        />
    );
}
