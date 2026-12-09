import { fullDate } from '@/shared/utils/format';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { MailAvatar } from '@/modules/mail-legacy/components/MailAvatar';
import { addressLabel, addressList } from '@/modules/mail-legacy/utils';
import type { MailTag, MessageFull } from '@/modules/mail-legacy/contracts/mail';

export function MessageTagChips({
    keywords,
    tags,
}: {
    keywords: string[];
    tags: MailTag[];
}) {
    const matched = tags.filter((t) => keywords.includes(t.keyword));
    if (matched.length === 0) return null;
    return (
        <div className='mt-2.5 flex flex-wrap gap-1.5'>
            {matched.map((tag) => (
                <span
                    key={tag.keyword}
                    className='inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none'
                    style={{
                        borderColor: `${tag.color}55`,
                        backgroundColor: `${tag.color}14`,
                        color: tag.color,
                    }}
                >
                    <span
                        className='h-1.5 w-1.5 rounded-full'
                        style={{ backgroundColor: tag.color }}
                    />
                    {tag.name}
                </span>
            ))}
        </div>
    );
}

export function MessageMeta({
    message,
    actions,
}: {
    message: MessageFull;
    actions?: ReactNode;
}) {
    const [showDetails, setShowDetails] = useState(false);
    const sender = message.from[0];

    return (
        <div className='mt-4 flex items-start gap-3'>
            <MailAvatar address={sender} className='h-10 w-10' />
            <div className='min-w-0 flex-1'>
                <div className='flex flex-wrap items-baseline gap-x-2'>
                    <span className='text-sm font-semibold text-foreground'>
                        {addressLabel(sender)}
                    </span>
                    {sender?.name?.trim() && (
                        <span className='truncate text-xs text-muted-foreground'>
                            &lt;{sender.address}&gt;
                        </span>
                    )}
                    <button
                        type='button'
                        onClick={() => setShowDetails((s) => !s)}
                        className='inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
                    >
                        {showDetails ? 'Ocultar' : 'Mostrar detalles'}
                        <ChevronDown
                            className={cn(
                                'h-3 w-3 transition-transform',
                                showDetails && 'rotate-180',
                            )}
                        />
                    </button>
                </div>
                <p className='mt-0.5 text-xs text-muted-foreground'>
                    a {addressList(message.to)}
                </p>
                {showDetails && (
                    <div className='mt-1 space-y-0.5 text-xs text-muted-foreground'>
                        {message.cc.length > 0 && <p>CC: {addressList(message.cc)}</p>}
                        {message.replyTo.length > 0 && (
                            <p>Responder a: {addressList(message.replyTo)}</p>
                        )}
                        <p>Fecha: {fullDate(message.date)}</p>
                    </div>
                )}
            </div>
            <div className='flex shrink-0 flex-col items-end gap-2'>
                <span className='text-xs text-muted-foreground'>
                    {fullDate(message.date)}
                </span>
                {actions}
            </div>
        </div>
    );
}
