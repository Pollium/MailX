import { ScrollShadow, Table } from '@heroui/react';
import type { ReactNode } from 'react';
import {
    DATA_GRID_ALIGN,
    DATA_GRID_EDGE_CELL,
    rowHeaderIdOf
} from '@/shared/utils/dataGrid';
import type { DataGridColumn, DataGridSortDescriptor } from '@/shared/utils/dataGrid';

interface DataGridProps<T>{
    label: string;
    columns: DataGridColumn<T>[];
    rows: T[];
    getRowId: (row: T) => string;
    renderActions?: (row: T) => ReactNode;
    actionsLabel?: string;
    emptyState?: ReactNode;
    // Controlado: el orden se aplica sobre todas las filas antes de paginar, así
    // que lo decide quien pagina (ResourceListState) y `rows` llega ya ordenado.
    sort?: DataGridSortDescriptor;
    onSortChange: (sort: DataGridSortDescriptor) => void;
}

const DataGrid = <T,>({
    label,
    columns,
    rows,
    getRowId,
    renderActions,
    actionsLabel = 'Acciones',
    emptyState,
    sort,
    onSortChange
}: DataGridProps<T>) => {
    const rowHeaderId = rowHeaderIdOf(columns);

    return (
        <Table.Root variant='primary'>
            <ScrollShadow
                orientation='horizontal'
                hideScrollBar
                className='[--scroll-shadow-scrollbar-size:0px]'
            >
                <Table.Content
                    aria-label={label}
                    sortDescriptor={sort}
                    onSortChange={(next) => {
                        if(next.column === undefined) return;

                        onSortChange({ column: String(next.column), direction: next.direction });
                    }}
                >
                    <Table.Header>
                        <Table.Collection items={columns}>
                            {(column: DataGridColumn<T>) => {
                                const align = column.align ?? 'start';

                                return (
                                    <Table.Column
                                        id={column.id}
                                        isRowHeader={column.id === rowHeaderId}
                                        allowsSorting={column.allowsSorting}
                                        width={column.width}
                                        className={[DATA_GRID_ALIGN[align], column.headerClassName ?? ''].join(' ')}
                                    >
                                        {column.allowsSorting === true
                                            ? ({ sortDirection }) => (
                                                <Table.SortableColumnHeader
                                                    sortDirection={sortDirection}
                                                    className={align === 'end' ? 'justify-end gap-1' : 'justify-start gap-1'}
                                                >
                                                    {column.header}
                                                </Table.SortableColumnHeader>
                                            )
                                            : column.header}
                                    </Table.Column>
                                );
                            }}
                        </Table.Collection>

                        {renderActions === undefined ? null : (
                            <Table.Column
                                aria-label={actionsLabel}
                                className={`${DATA_GRID_EDGE_CELL} after:content-none`}
                            />
                        )}
                    </Table.Header>

                    <Table.Body renderEmptyState={emptyState === undefined ? undefined : () => emptyState}>
                        {rows.map((row) => (
                            <Table.Row key={getRowId(row)} id={getRowId(row)} className='last:[&>td]:border-b-0'>
                                <Table.Collection items={columns}>
                                    {(column: DataGridColumn<T>) => {
                                        const align = column.align ?? 'start';

                                        return (
                                            <Table.Cell
                                                className={[
                                                    DATA_GRID_ALIGN[align],
                                                    align === 'end' ? 'tabular-nums' : '',
                                                    column.cellClassName ?? ''
                                                ].join(' ')}
                                            >
                                                {column.cell(row)}
                                            </Table.Cell>
                                        );
                                    }}
                                </Table.Collection>

                                {renderActions === undefined ? null : (
                                    <Table.Cell className={`${DATA_GRID_EDGE_CELL} text-center`}>
                                        {renderActions(row)}
                                    </Table.Cell>
                                )}
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Content>
            </ScrollShadow>
        </Table.Root>
    );
};

export default DataGrid;
