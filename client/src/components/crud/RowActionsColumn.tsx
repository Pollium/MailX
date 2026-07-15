import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';

interface RowActionsOptions<T> {
    onEdit?: (row: T) => void;
    onDelete: (row: T) => void;
    rowId: (row: T) => string | number;
    busyId?: string | number | null;
}

export function createRowActionsColumn<T>({
    onEdit,
    onDelete,
    rowId,
    busyId,
}: RowActionsOptions<T>): ColumnDef<T> {
    return {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => {
            const item = row.original;
            const isBusy = busyId === rowId(item);
            return (
                <div className="flex justify-end">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Acciones"
                                disabled={isBusy}
                            >
                                {isBusy ? (
                                    <Spinner />
                                ) : (
                                    <MoreHorizontal className="h-4 w-4" />
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {onEdit && (
                                <DropdownMenuItem onSelect={() => onEdit(item)}>
                                    <Pencil className="h-4 w-4" />
                                    Editar
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                disabled={isBusy}
                                onSelect={() => onDelete(item)}
                            >
                                <Trash2 className="h-4 w-4" />
                                Borrar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            );
        },
    };
}
