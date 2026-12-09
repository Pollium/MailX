import * as React from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { notify } from '@/shared/services/toast';
import { errorMessage } from '@/modules/mail-legacy/utils';
import { useDeleteTag } from '@/modules/mail-legacy/hooks/useMail';
import { SectionHeader } from '@/modules/mail-legacy/components/FolderList';
import type { MailTag } from '@/modules/mail-legacy/contracts/mail';

function TagRow({
    tag,
    isActive,
    onSelect,
}: {
    tag: MailTag;
    isActive: boolean;
    onSelect: () => void;
}) {
    const deleteTag = useDeleteTag();

    const onRemove = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await deleteTag.send(tag.keyword);
            notify.success('Etiqueta eliminada.');
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo eliminar.'));
        }
    };

    return (
        <div
            className={cn(
                'group/tag relative flex items-center rounded-lg transition-colors',
                isActive ? 'bg-muted-surface' : 'hover:bg-muted-surface/60',
            )}
        >
            <button
                type='button'
                onClick={onSelect}
                className={cn(
                    'flex h-9 min-w-0 flex-1 items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors',
                    isActive
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground group-hover/tag:text-foreground',
                )}
            >
                <span
                    className='ml-1.5 size-2 shrink-0 rounded-full'
                    style={{ backgroundColor: tag.color }}
                />
                <span className='min-w-0 flex-1 truncate'>{tag.name}</span>
            </button>
            <button
                type='button'
                aria-label={`Eliminar etiqueta ${tag.name}`}
                onClick={(e) => void onRemove(e)}
                className='absolute right-1.5 hidden h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-destructive group-hover/tag:flex'
            >
                <Trash2 className='h-3.5 w-3.5' />
            </button>
        </div>
    );
}

interface TagListProps {
    tags: MailTag[] | undefined;
    activeTag: string | null;
    onSelectTag: (keyword: string | null) => void;
    onCreate: () => void;
}

export function TagList({ tags, activeTag, onSelectTag, onCreate }: TagListProps) {
    return (
        <div>
            <SectionHeader
                action={
                    <button
                        type='button'
                        aria-label='Nueva etiqueta'
                        onClick={onCreate}
                        className='rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-accent-surface hover:text-foreground'
                    >
                        <Plus className='h-3.5 w-3.5' />
                    </button>
                }
            >
                Etiquetas
            </SectionHeader>
            <div className='space-y-0.5'>
                {!tags || tags.length === 0 ? (
                    <button
                        type='button'
                        onClick={onCreate}
                        className='flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent-surface/60 hover:text-foreground'
                    >
                        <Tag className='h-4 w-4' />
                        Crear etiqueta
                    </button>
                ) : (
                    tags.map((tag) => (
                        <TagRow
                            key={tag.keyword}
                            tag={tag}
                            isActive={tag.keyword === activeTag}
                            onSelect={() =>
                                onSelectTag(tag.keyword === activeTag ? null : tag.keyword)
                            }
                        />
                    ))
                )}
            </div>
        </div>
    );
}
