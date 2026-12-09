import { MENU_ITEM, MENU_POPOVER } from '@/shared/utils/menu';
import { DropdownItem, DropdownMenu, DropdownPopover, DropdownRoot, DropdownTrigger } from '@heroui/react';
import { Ellipsis, LucideIcon } from 'lucide-react';

export interface RowAction{
    id: string;
    label: string;
    icon: LucideIcon;
    isDanger?: boolean;
}

interface RowMenuProps{
    label: string;
    actions: RowAction[];
    onAction: (id: string) => void;
}

const RowMenu = ({ label, actions, onAction }: RowMenuProps) => (
    <DropdownRoot>
        <DropdownTrigger aria-label={label} className='grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-pressed hover:text-foreground'>
            <Ellipsis className='size-4' aria-hidden='true' />
        </DropdownTrigger>
        <DropdownPopover placement='bottom end' className={MENU_POPOVER}>
            <DropdownMenu aria-label={label} onAction={(key) => onAction(String(key))}>
                {actions.map((action) => (
                    <DropdownItem key={action.id} id={action.id} textValue={action.label} variant={action.isDanger === true ? 'danger' : 'default'} className={MENU_ITEM}>
                        <action.icon className='size-4' aria-hidden='true' />
                        {action.label}
                    </DropdownItem>
                ))}
            </DropdownMenu>
        </DropdownPopover>
    </DropdownRoot>
);

export default RowMenu;
