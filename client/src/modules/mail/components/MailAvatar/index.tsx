import { Avatar } from '@heroui/react';
import { cn } from '@/shared/utils/cn';
import { avatarColor, initials } from '@/modules/mail/utils';
import type { MailAddress } from '@/modules/mail/contracts/mail';

interface MailAvatarProps {
    address: MailAddress | undefined;
    className?: string;
}

export function MailAvatar({ address, className }: MailAvatarProps) {
    const seed = address?.address || address?.name || '?';
    return (
        <Avatar className={cn('h-9 w-9', className)}>
            <Avatar.Fallback
                className='flex h-full w-full items-center justify-center rounded-full text-white'
                style={{ backgroundColor: avatarColor(seed) }}
            >
                {initials(address)}
            </Avatar.Fallback>
        </Avatar>
    );
}
