import { MailFolder } from '@/modules/mail/contracts/mail';
import { iconOf, labelOf } from '@/modules/mail/utils/folders';
import { MENU_ITEM, MENU_POPOVER } from '@/shared/utils/menu';
import { DropdownItem, DropdownMenu, DropdownPopover, DropdownRoot, DropdownTrigger } from '@heroui/react';
import { FolderInput } from 'lucide-react';

interface MoveMenuProps{
    folders: MailFolder[];
    onMove: (folder: MailFolder) => void;
}

const MoveMenu = ({ folders, onMove }: MoveMenuProps) => (
    <DropdownRoot>
        <DropdownTrigger aria-label='Mover a' className='grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-hover hover:text-foreground'>
            <FolderInput className='size-4' aria-hidden='true' />
        </DropdownTrigger>
        <DropdownPopover placement='bottom end' className={`${MENU_POPOVER} max-h-80 overflow-y-auto`}>
            <DropdownMenu aria-label='Mover a' onAction={(key) => {
                const folder = folders.find((item) => item.path === key);
                if(folder !== undefined) onMove(folder);
            }}>
                {folders.map((folder) => {
                    const Icon = iconOf(folder);
                    return (
                        <DropdownItem key={folder.path} id={folder.path} textValue={labelOf(folder)} className={MENU_ITEM} style={{ paddingInlineStart: `${0.5 + folder.level * 0.75}rem` }}>
                            <Icon className='size-4 text-muted' aria-hidden='true' />
                            {labelOf(folder)}
                        </DropdownItem>
                    );
                })}
            </DropdownMenu>
        </DropdownPopover>
    </DropdownRoot>
);

export default MoveMenu;
