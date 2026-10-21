import { Dropdown } from '@heroui/react';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type { Key } from 'react';

interface RowActionsProps{
    onEdit?: () => void;
    onDelete: () => void;
    isBusy: boolean;
}

const RowActions = ({ onEdit, onDelete, isBusy }: RowActionsProps) => {
    const onAction = (key: Key) => {
        if(key === 'edit') onEdit?.();
        if(key === 'delete') onDelete();
    };

    return (
        <Dropdown>
            <Dropdown.Trigger
                aria-label='Acciones de la fila'
                isDisabled={isBusy}
                className='mx-auto flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50'
            >
                <MoreHorizontal className='size-4' />
            </Dropdown.Trigger>

            <Dropdown.Popover placement='bottom end' className='w-44 p-1.5'>
                <Dropdown.Menu aria-label='Acciones de la fila' onAction={onAction}>
                    {onEdit === undefined ? null : (
                        <Dropdown.Item
                            id='edit'
                            className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-foreground'
                        >
                            <Pencil className='size-4' />
                            Editar
                        </Dropdown.Item>
                    )}
                    <Dropdown.Item
                        id='delete'
                        className='flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-danger'
                    >
                        <Trash2 className='size-4' />
                        Borrar
                    </Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown>
    );
};

export default RowActions;
