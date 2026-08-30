import type { ReactNode } from 'react';

export type DataGridAlign = 'start' | 'end';

export type DataGridSortDirection = 'ascending' | 'descending';

export interface DataGridSortDescriptor{
    column: string;
    direction: DataGridSortDirection;
}

export interface DataGridColumn<T>{
    id: string;
    header: ReactNode;
    align?: DataGridAlign;
    isRowHeader?: boolean;
    allowsSorting?: boolean;
    sortValue?: (row: T) => number | string;
    width?: number;
    headerClassName?: string;
    cellClassName?: string;
    cell: (row: T) => ReactNode;
}

export const DATA_GRID_ALIGN = {
    start: '',
    end: 'text-right'
} as const;

export const DATA_GRID_EDGE_CELL = 'sticky end-0 w-14 border-l border-separator/50 px-2';

export const rowHeaderIdOf = <T>(columns: DataGridColumn<T>[]): string | undefined => {
    const explicit = columns.find((column) => column.isRowHeader === true);

    return (explicit ?? columns[0])?.id;
};

export const sortRows = <T>(
    rows: T[],
    columns: DataGridColumn<T>[],
    descriptor: DataGridSortDescriptor | undefined
): T[] => {
    if(descriptor === undefined) return rows;

    const sortValue = columns.find((column) => column.id === descriptor.column)?.sortValue;

    if(sortValue === undefined) return rows;

    const ascending = [...rows].sort((left, right) => {
        const first = sortValue(left);
        const second = sortValue(right);

        if(typeof first === 'number' && typeof second === 'number') return first - second;

        return String(first).localeCompare(String(second));
    });

    return descriptor.direction === 'descending' ? ascending.reverse() : ascending;
};
