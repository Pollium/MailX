import { OutgoingAttachment } from '@/modules/mail/contracts/mail';
import { sizeOf } from '@/modules/mail/utils/send';
import { formatBytes } from '@/shared/utils/format';
import { Paperclip, X } from 'lucide-react';

interface OutgoingFilesProps{
    files: OutgoingAttachment[];
    onRemove: (index: number) => void;
}

const OutgoingFiles = ({ files, onRemove }: OutgoingFilesProps) => files.length === 0 ? null : (
    <ul className='flex flex-wrap gap-1.5 px-3 pb-3'>
        {files.map((file, index) => (
            <li key={`${file.filename}-${index}`} className='flex h-7 max-w-64 items-center gap-1.5 rounded-md border border-line pe-1 ps-2 text-xs'>
                <Paperclip className='size-3.5 shrink-0 text-muted' aria-hidden='true' />
                <span className='truncate'>{file.filename}</span>
                <span className='shrink-0 tabular-nums text-faint'>{formatBytes(sizeOf(file.contentBase64))}</span>
                <button type='button' aria-label={`Quitar ${file.filename}`} onClick={() => onRemove(index)} className='grid size-5 place-items-center rounded-sm text-muted hover:bg-hover hover:text-foreground'>
                    <X className='size-3' aria-hidden='true' />
                </button>
            </li>
        ))}
    </ul>
);

export default OutgoingFiles;
