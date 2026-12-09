import NavItem from '@/shared/components/layout/NavItem';
import { MailFolder } from '@/modules/mail/contracts/mail';
import { iconOf, labelOf } from '@/modules/mail/utils/folders';
import { ReactNode } from 'react';

interface FolderEntryProps{
    folder: MailFolder;
    to: string;
    isActive: boolean;
    menu?: ReactNode;
}

const QUIET = new Set(['sent', 'drafts', 'archive', 'trash']);

const FolderEntry = ({ folder, to, isActive, menu }: FolderEntryProps) => {
    const Icon = iconOf(folder);

    return (
        <NavItem
            to={to}
            label={labelOf(folder)}
            isActive={isActive}
            indent={folder.level}
            count={folder.specialUse !== null && QUIET.has(folder.specialUse) ? null : folder.unread}
            icon={<Icon className='size-4 shrink-0 text-muted group-aria-[current=page]:text-foreground' aria-hidden='true' />}
            menu={menu}
        />
    );
};

export default FolderEntry;
