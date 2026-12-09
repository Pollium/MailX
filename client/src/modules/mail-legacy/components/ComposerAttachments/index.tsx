import * as React from 'react';
import { Button } from '@heroui/react';
import { Paperclip, X } from 'lucide-react';
import { formatBytes } from '@/shared/utils/format';
import type { DraftAttachment } from '@/modules/mail-legacy/utils/composerUtils';

interface AttachmentListProps {
    attachments: DraftAttachment[];
    onRemove: (index: number) => void;
}

export function AttachmentList({ attachments, onRemove }: AttachmentListProps) {
    if (attachments.length === 0) return null;

    return (
        <div className='flex flex-wrap gap-2 border-t px-4 py-2'>
            {attachments.map((att, i) => (
                <span
                    key={`${att.filename}-${i}`}
                    className='inline-flex items-center gap-2 rounded-md border bg-muted-surface/50 py-1 pl-2.5 pr-1 text-xs'
                >
                    <Paperclip className='h-3 w-3 text-muted-foreground' />
                    <span className='max-w-[160px] truncate font-medium'>
                        {att.filename}
                    </span>
                    <span className='text-muted-foreground'>{formatBytes(att.size)}</span>
                    <button
                        type='button'
                        aria-label={`Quitar ${att.filename}`}
                        onClick={() => onRemove(i)}
                        className='rounded-sm p-0.5 text-muted-foreground hover:bg-background hover:text-destructive'
                    >
                        <X className='h-3 w-3' />
                    </button>
                </span>
            ))}
        </div>
    );
}

interface AttachButtonProps {
    onFiles: (files: FileList) => void;
}

export function AttachButton({ onFiles }: AttachButtonProps) {
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    return (
        <>
            <input
                ref={fileInputRef}
                type='file'
                multiple
                className='hidden'
                onChange={(e) => {
                    if (e.target.files) onFiles(e.target.files);
                    e.target.value = '';
                }}
            />
            <Button
                type='button'
                variant='ghost'
                size='sm'
                isIconOnly
                aria-label='Adjuntar archivo'
                onPress={() => fileInputRef.current?.click()}
            >
                <Paperclip className='h-4 w-4' />
            </Button>
        </>
    );
}
