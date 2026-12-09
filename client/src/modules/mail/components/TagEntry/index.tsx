import NavItem from '@/shared/components/layout/NavItem';
import { MailTag } from '@/modules/mail/contracts/mail';
import { ReactNode } from 'react';

interface TagEntryProps{
    tag: MailTag;
    to: string;
    isActive: boolean;
    menu: ReactNode;
}

const TagEntry = ({ tag, to, isActive, menu }: TagEntryProps) => (
    <NavItem
        to={to}
        label={tag.name}
        isActive={isActive}
        icon={<span className='grid size-4 shrink-0 place-items-center' aria-hidden='true'><span className='size-2 rounded-full' style={{ backgroundColor: tag.color }} /></span>}
        menu={menu}
    />
);

export default TagEntry;
