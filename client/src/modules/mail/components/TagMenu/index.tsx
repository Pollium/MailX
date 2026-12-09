import Tick from '@/shared/components/ui/Tick';
import { MailTag } from '@/modules/mail/contracts/mail';
import { MENU_HEADER, MENU_ITEM, MENU_POPOVER } from '@/shared/utils/menu';
import { DropdownItem, DropdownMenu, DropdownPopover, DropdownRoot, DropdownSection, DropdownTrigger, Header } from '@heroui/react';
import { Tag } from 'lucide-react';

interface TagMenuProps{
    tags: MailTag[];
    keywords: string[];
    onChange: (keywords: string[]) => void;
}

const TagMenu = ({ tags, keywords, onChange }: TagMenuProps) => {
    const toggle = (keyword: string) => onChange(keywords.includes(keyword) ? keywords.filter((item) => item !== keyword) : [...keywords, keyword]);

    return (
        <DropdownRoot>
            <DropdownTrigger aria-label='Etiquetas' className='grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-hover hover:text-foreground'>
                <Tag className='size-4' aria-hidden='true' />
            </DropdownTrigger>
            <DropdownPopover placement='bottom end' className={MENU_POPOVER}>
                <DropdownMenu aria-label='Etiquetas' shouldCloseOnSelect={false} onAction={(key) => toggle(String(key))}>
                    <DropdownSection>
                        <Header className={MENU_HEADER}>Etiquetas</Header>
                        {tags.length === 0 ? (
                            <DropdownItem id='none' textValue='Sin etiquetas' isDisabled className={MENU_ITEM}>Crea una desde la barra lateral.</DropdownItem>
                        ) : tags.map((tag) => (
                            <DropdownItem key={tag.keyword} id={tag.keyword} textValue={tag.name} className={MENU_ITEM}>
                                <span className='size-2 rounded-full' style={{ backgroundColor: tag.color }} aria-hidden='true' />
                                {tag.name}
                                <Tick isOn={keywords.includes(tag.keyword)} />
                            </DropdownItem>
                        ))}
                    </DropdownSection>
                </DropdownMenu>
            </DropdownPopover>
        </DropdownRoot>
    );
};

export default TagMenu;
