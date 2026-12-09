import { Attachment, mailRoutes } from '@/modules/mail/contracts/mail';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { download } from '@/shared/services/download';
import { notify } from '@/shared/services/toast';
import { formatBytes } from '@/shared/utils/format';
import { Download, File, FileArchive, FileImage, FileText, LucideIcon } from 'lucide-react';
import { useState } from 'react';

interface AttachmentChipProps{
    attachment: Attachment;
    folder: string;
    uid: number;
}

const iconOf = (type: string): LucideIcon => {
    if(type.startsWith('image/')) return FileImage;
    if(/zip|compressed|tar/.test(type)) return FileArchive;
    if(type.startsWith('text/') || type.includes('pdf')) return FileText;
    return File;
};

const AttachmentChip = ({ attachment, folder, uid }: AttachmentChipProps) => {
    const [isBusy, setBusy] = useState(false);
    const Icon = iconOf(attachment.contentType);

    const save = async () => {
        setBusy(true);
        try{
            await download(mailRoutes.attachment, { path: { uid }, query: { folder, part: attachment.partId } }, attachment.filename);
        }catch(error: unknown){
            notify.failure(error, mailCopy);
        }finally{
            setBusy(false);
        }
    };

    return (
        <button type='button' onClick={() => void save()} disabled={isBusy} className='group flex h-9 max-w-64 items-center gap-2 rounded-md border border-line px-2.5 text-start transition-colors hover:bg-hover disabled:opacity-60'>
            <Icon className='size-4 shrink-0 text-muted' aria-hidden='true' />
            <span className='min-w-0 truncate text-sm'>{attachment.filename}</span>
            <span className='shrink-0 text-xs tabular-nums text-faint'>{formatBytes(attachment.size)}</span>
            <Download className='size-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100' aria-hidden='true' />
        </button>
    );
};

export default AttachmentChip;
