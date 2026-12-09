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

const EXTENSION = /\.([a-z0-9]{1,5})$/i;

const iconOf = (type: string): LucideIcon => {
    if(type.startsWith('image/')) return FileImage;
    if(/zip|compressed|tar/.test(type)) return FileArchive;
    if(type.startsWith('text/') || type.includes('pdf')) return FileText;
    return File;
};

const AttachmentChip = ({ attachment, folder, uid }: AttachmentChipProps) => {
    const [isBusy, setBusy] = useState(false);
    const Icon = iconOf(attachment.contentType);
    const kind = EXTENSION.exec(attachment.filename)?.[1]?.toUpperCase();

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
        <button type='button' onClick={() => void save()} disabled={isBusy} title={`Descargar ${attachment.filename}`} className='group flex h-13 min-w-0 items-center gap-3 rounded-lg border border-line bg-panel ps-2 pe-3 text-start transition-colors hover:bg-hover disabled:opacity-60'>
            <span className='grid size-9 shrink-0 place-items-center rounded-md bg-band text-muted'>
                <Icon className='size-4' aria-hidden='true' />
            </span>
            <span className='flex min-w-0 flex-1 flex-col'>
                <span className='truncate text-sm'>{attachment.filename}</span>
                <span className='truncate text-xs tabular-nums text-faint'>{kind === undefined ? '' : `${kind} · `}{formatBytes(attachment.size)}</span>
            </span>
            <Download className='size-4 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100' aria-hidden='true' />
        </button>
    );
};

export default AttachmentChip;
