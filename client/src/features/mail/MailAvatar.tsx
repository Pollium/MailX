import type { MailAddress } from '@/shared';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { avatarColor, initials } from '@/features/mail/utils';

interface MailAvatarProps {
    address: MailAddress | undefined;
    className?: string;
}

export function MailAvatar({ address, className }: MailAvatarProps) {
    const seed = address?.address || address?.name || '?';
    return (
        <Avatar className={cn('h-9 w-9', className)}>
            <AvatarFallback
                className="text-white"
                style={{ backgroundColor: avatarColor(seed) }}
            >
                {initials(address)}
            </AvatarFallback>
        </Avatar>
    );
}
