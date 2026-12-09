import {
    Download,
    File,
    FileArchive,
    FileImage,
    FileText,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatBytes } from '@/shared/utils/format';
import type { Attachment } from '@/modules/mail-legacy/contracts/mail';

function attachmentIcon(contentType: string): LucideIcon {
    if (contentType.startsWith('image/')) return FileImage;
    if (
        contentType.includes('zip') ||
        contentType.includes('compressed') ||
        contentType.includes('tar')
    ) {
        return FileArchive;
    }
    if (contentType.startsWith('text/') || contentType.includes('pdf')) {
        return FileText;
    }
    return File;
}

export function AttachmentCard({
    attachment,
    href,
}: {
    attachment: Attachment;
    href: string;
}) {
    const Icon = attachmentIcon(attachment.contentType);
    return (
        <a
            href={href}
            download={attachment.filename}
            className='group/att flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm transition-colors hover:border-foreground/20 hover:bg-accent-surface'
        >
            <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted-surface text-muted-foreground'>
                <Icon className='h-4 w-4' />
            </span>
            <span className='min-w-0'>
                <span className='block max-w-[180px] truncate font-medium text-foreground'>
                    {attachment.filename}
                </span>
                <span className='text-xs text-muted-foreground'>
                    {formatBytes(attachment.size)}
                </span>
            </span>
            <Download className='ml-1 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/att:opacity-100' />
        </a>
    );
}
