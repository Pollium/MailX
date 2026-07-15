import { useMemo, useState } from 'react';
import { Input } from '@heroui/react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ColumnDef } from '@/shared/contracts/table';

const PAGE_SIZES = [10, 25, 50, 100] as const;
const DEFAULT_PAGE_SIZE = 25;

interface DataTableProps<T> {
    columns: ColumnDef<T>[];
    data: T[];
    getRowKey: (row: T) => string | number;
    emptyState: ReactNode;
    searchPlaceholder?: string;
    // Texto sobre el que filtra la búsqueda; por defecto serializa la fila.
    searchAccessor?: (row: T) => string;
}

const alignClass = (align: ColumnDef<unknown>['align']) =>
    align === 'end' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

export function DataTable<T>({
    columns,
    data,
    getRowKey,
    emptyState,
    searchPlaceholder,
    searchAccessor,
}: DataTableProps<T>) {
    const [query, setQuery] = useState('');
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);

    const toText = useMemo(
        () => searchAccessor ?? ((row: T) => JSON.stringify(row).toLowerCase()),
        [searchAccessor],
    );

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return data;
        return data.filter((row) => toText(row).toLowerCase().includes(q));
    }, [data, query, toText]);

    const sorted = useMemo(() => {
        if (!sortKey) return filtered;
        const col = columns.find((c) => c.key === sortKey);
        if (!col?.sortValue) return filtered;
        const value = col.sortValue;
        const dir = sortDir === 'asc' ? 1 : -1;
        return [...filtered].sort((a, b) => {
            const av = value(a);
            const bv = value(b);
            if (av < bv) return -1 * dir;
            if (av > bv) return 1 * dir;
            return 0;
        });
    }, [filtered, columns, sortKey, sortDir]);

    const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(pageIndex, pageCount - 1);
    const rows = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);
    const showPagination = sorted.length > pageSize || pageSize !== DEFAULT_PAGE_SIZE;

    const toggleSort = (col: ColumnDef<T>) => {
        if (!col.sortable || !col.sortValue) return;
        if (sortKey === col.key) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortKey(col.key);
            setSortDir('asc');
        }
    };

    return (
        <div className='space-y-3'>
            {searchPlaceholder && (
                <Input
                    aria-label={searchPlaceholder}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setPageIndex(0);
                    }}
                    placeholder={searchPlaceholder}
                    className='h-9 max-w-sm'
                />
            )}

            <div className='overflow-hidden rounded-md border border-border'>
                <table className='w-full text-sm'>
                    <thead>
                        <tr className='border-b border-border bg-muted/40'>
                            {columns.map((col) => {
                                const active = sortKey === col.key;
                                const sortable = col.sortable && col.sortValue;
                                return (
                                    <th
                                        key={col.key}
                                        className={`h-10 px-3 font-medium text-muted-foreground ${alignClass(col.align)} ${col.headerClassName ?? ''}`}
                                    >
                                        {sortable ? (
                                            <button
                                                type='button'
                                                className='inline-flex items-center gap-1 hover:text-foreground'
                                                onClick={() => toggleSort(col)}
                                            >
                                                {col.header}
                                                {active ? (
                                                    sortDir === 'asc' ? (
                                                        <ChevronUp className='size-3.5' />
                                                    ) : (
                                                        <ChevronDown className='size-3.5' />
                                                    )
                                                ) : (
                                                    <ChevronsUpDown className='size-3.5 opacity-50' />
                                                )}
                                            </button>
                                        ) : (
                                            col.header
                                        )}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length ? (
                            rows.map((row) => (
                                <tr
                                    key={getRowKey(row)}
                                    className='border-b border-border last:border-0 hover:bg-muted/30'
                                >
                                    {columns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`px-3 py-2.5 align-middle ${alignClass(col.align)} ${col.className ?? ''}`}
                                        >
                                            {col.cell(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className='p-0 text-center'>
                                    {emptyState}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {showPagination && (
                    <div className='flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-2'>
                        <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                            <span>Filas por página</span>
                            <select
                                value={pageSize}
                                onChange={(e) => {
                                    setPageSize(Number(e.target.value));
                                    setPageIndex(0);
                                }}
                                className='h-8 rounded-md border border-border bg-transparent px-2 text-sm'
                                aria-label='Filas por página'
                            >
                                {PAGE_SIZES.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className='flex items-center gap-3'>
                            <span className='text-sm text-muted-foreground'>
                                Página {safePage + 1} de {pageCount}
                            </span>
                            <div className='flex items-center gap-1'>
                                <button
                                    type='button'
                                    className='flex size-8 items-center justify-center rounded-md border border-border disabled:opacity-40'
                                    onClick={() => setPageIndex(Math.max(0, safePage - 1))}
                                    disabled={safePage === 0}
                                    aria-label='Página anterior'
                                >
                                    <ChevronLeft className='size-4' />
                                </button>
                                <button
                                    type='button'
                                    className='flex size-8 items-center justify-center rounded-md border border-border disabled:opacity-40'
                                    onClick={() => setPageIndex(Math.min(pageCount - 1, safePage + 1))}
                                    disabled={safePage >= pageCount - 1}
                                    aria-label='Página siguiente'
                                >
                                    <ChevronRight className='size-4' />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
