import type { ReactNode } from 'react';

// Definición de columna propia (reemplaza a ColumnDef de @tanstack/react-table).
export interface ColumnDef<T> {
    key: string;
    header: ReactNode;
    cell: (row: T) => ReactNode;
    align?: 'start' | 'center' | 'end';
    // Orden en cliente: si `sortable`, se ordena por `sortValue(row)` (o se omite si no se da).
    sortable?: boolean;
    sortValue?: (row: T) => string | number;
    className?: string;
    headerClassName?: string;
}
