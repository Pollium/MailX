import { Button } from '@heroui/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ColumnDef } from '@/shared/contracts/table';

interface RowActionsOptions<T> {
    onEdit?: (row: T) => void;
    onDelete: (row: T) => void;
    rowId: (row: T) => string | number;
    busyId?: string | number | null;
}

// Columna de acciones por fila (editar / borrar) con botones-icono de HeroUI.
export function rowActionsColumn<T>({
    onEdit,
    onDelete,
    rowId,
    busyId,
}: RowActionsOptions<T>): ColumnDef<T> {
    return {
        key: 'actions',
        header: '',
        align: 'end',
        cell: (row) => {
            const busy = busyId === rowId(row);
            return (
                <div className='flex justify-end gap-1'>
                    {onEdit && (
                        <Button
                            variant='ghost'
                            size='sm'
                            aria-label='Editar'
                            onPress={() => onEdit(row)}
                        >
                            <Pencil className='size-4' />
                        </Button>
                    )}
                    <Button
                        variant='ghost'
                        size='sm'
                        aria-label='Borrar'
                        isDisabled={busy}
                        isPending={busy}
                        onPress={() => onDelete(row)}
                    >
                        <Trash2 className='size-4' />
                    </Button>
                </div>
            );
        },
    };
}
