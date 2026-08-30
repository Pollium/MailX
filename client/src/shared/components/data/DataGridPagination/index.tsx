import { Pagination } from '@heroui/react';

interface DataGridPaginationProps{
    page: number;
    pageCount: number;
    total: number;
    onPageChange: (page: number) => void;
}

const DataGridPagination = ({ page, pageCount, total, onPageChange }: DataGridPaginationProps) => (
    <Pagination className='flex items-center justify-between gap-3'>
        <Pagination.Summary className='text-sm text-muted-foreground'>
            {total} {total === 1 ? 'resultado' : 'resultados'} · página {page + 1} de {pageCount}
        </Pagination.Summary>

        <Pagination.Content className='flex items-center gap-1'>
            <Pagination.Item>
                <Pagination.Previous
                    isDisabled={page === 0}
                    onPress={() => onPageChange(page - 1)}
                >
                    <Pagination.PreviousIcon />
                    Anterior
                </Pagination.Previous>
            </Pagination.Item>

            <Pagination.Item>
                <Pagination.Next
                    isDisabled={page >= pageCount - 1}
                    onPress={() => onPageChange(page + 1)}
                >
                    Siguiente
                    <Pagination.NextIcon />
                </Pagination.Next>
            </Pagination.Item>
        </Pagination.Content>
    </Pagination>
);

export default DataGridPagination;
