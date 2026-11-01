import { useState } from 'react';
import { SearchField } from '@heroui/react';
import { ApiError } from '@/shared/services/ApiError';
import DataGrid from '@/shared/components/data/DataGrid';
import DataGridPagination from '@/shared/components/data/DataGridPagination';
import DataGridSkeleton from '@/shared/components/data/DataGridSkeleton';
import type { ReactNode } from 'react';
import { sortRows } from '@/shared/utils/dataGrid';
import type { DataGridColumn, DataGridSortDescriptor } from '@/shared/utils/dataGrid';

const PAGE_SIZE = 25;

// Búsqueda por defecto sobre los valores de texto/número de la fila. Con
// JSON.stringify también casaban los nombres de las claves («spam» -> spamEnabled).
const searchText = (row: unknown): string =>
    Object.values(row as object)
        .flat()
        .filter((value) => typeof value === 'string' || typeof value === 'number')
        .join(' ');

interface ResourceListStateProps<T>{
    label: string;
    loading: boolean;
    error: unknown;
    data: T[] | undefined;
    columns: DataGridColumn<T>[];
    getRowId: (row: T) => string;
    emptyState: ReactNode;
    errorFallback: string;
    renderActions?: (row: T) => ReactNode;
    searchPlaceholder?: string;
    searchAccessor?: (row: T) => string;
}

export function ResourceListState<T>({
    label,
    loading,
    error,
    data,
    columns,
    getRowId,
    emptyState,
    errorFallback,
    renderActions,
    searchPlaceholder,
    searchAccessor,
}: ResourceListStateProps<T>) {
    const [query, setQuery] = useState('');
    const [page, setPage] = useState(0);
    const [sort, setSort] = useState<DataGridSortDescriptor>();

    const rows = data ?? [];
    const needle = query.trim().toLowerCase();
    const toText = searchAccessor ?? searchText;
    const filtered = needle === ''
        ? rows
        : rows.filter((row) => toText(row).toLowerCase().includes(needle));

    // Esqueleto solo en la primera carga: al recargar tras una mutación se mantiene
    // la tabla (y su página/búsqueda) en vez de parpadear.
    if(loading && rows.length === 0) return <DataGridSkeleton />;

    if(error){
        return (
            <div role='alert' className='rounded-2xl border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive'>
                {error instanceof ApiError ? error.message : errorFallback}
            </div>
        );
    }

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(page, pageCount - 1);
    const visible = sortRows(filtered, columns, sort).slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

    return (
        <div className='flex flex-col gap-3'>
            {searchPlaceholder === undefined ? null : (
                <SearchField
                    aria-label={searchPlaceholder}
                    value={query}
                    onChange={(value) => {
                        setQuery(value);
                        setPage(0);
                    }}
                    className='max-w-sm'
                >
                    <SearchField.Group>
                        <SearchField.SearchIcon />
                        <SearchField.Input placeholder={searchPlaceholder} />
                        <SearchField.ClearButton />
                    </SearchField.Group>
                </SearchField>
            )}

            <DataGrid
                label={label}
                columns={columns}
                rows={visible}
                getRowId={getRowId}
                renderActions={renderActions}
                emptyState={emptyState}
                sort={sort}
                onSortChange={(next) => {
                    setSort(next);
                    setPage(0);
                }}
            />

            {filtered.length > PAGE_SIZE ? (
                <DataGridPagination
                    page={safePage}
                    pageCount={pageCount}
                    total={filtered.length}
                    onPageChange={setPage}
                />
            ) : null}
        </div>
    );
}
