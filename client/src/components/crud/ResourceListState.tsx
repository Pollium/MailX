import * as React from 'react';
import type { ColumnDef } from '@tanstack/react-table';

import { apiErrorMessage } from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { Spinner } from '@/components/ui/spinner';

interface ResourceListStateProps<T> {
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    data: T[] | undefined;
    columns: ColumnDef<T, unknown>[];
    searchPlaceholder?: string;
    emptyState: React.ReactNode;
    errorFallback: string;
}

export function ResourceListState<T>({
    isLoading,
    isError,
    error,
    data,
    columns,
    searchPlaceholder,
    emptyState,
    errorFallback,
}: ResourceListStateProps<T>) {
    if (isLoading) {
        return (
            <div className="flex h-40 items-center justify-center">
                <Spinner className="h-6 w-6 text-muted-foreground" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-md border border-destructive/50 p-4 text-sm text-destructive">
                {apiErrorMessage(error, errorFallback)}
            </div>
        );
    }

    return (
        <DataTable
            columns={columns}
            data={data ?? []}
            searchPlaceholder={searchPlaceholder}
            emptyState={emptyState}
        />
    );
}
