import * as React from 'react';
import { Skeleton } from '@heroui/react';
import { Trash2 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { folderIcon } from '@/modules/mail/utils';
import type { MailFolder } from '@/modules/mail/contracts/mail';

export function SectionHeader({
    children,
    action,
}: {
    children: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <div className='flex items-center justify-between px-3 pb-1.5 pt-1'>
            <span className='text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'>
                {children}
            </span>
            {action}
        </div>
    );
}

interface FolderRowProps {
    folder: MailFolder;
    isActive: boolean;
    onSelect: () => void;
    onDelete: () => void;
}

function FolderRow({ folder, isActive, onSelect, onDelete }: FolderRowProps) {
    const Icon = folderIcon(folder.specialUse);
    const unread = folder.unread ?? 0;
    const deletable = !folder.specialUse;

    return (
        <div
            className={cn(
                'group/folder relative flex items-center rounded-lg transition-colors',
                isActive ? 'bg-accent' : 'hover:bg-accent/60',
            )}
            style={{ paddingLeft: folder.level > 0 ? folder.level * 12 : 0 }}
        >
            <button
                type='button'
                onClick={onSelect}
                className={cn(
                    'flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    isActive
                        ? 'font-semibold text-foreground'
                        : 'font-medium text-muted-foreground group-hover/folder:text-foreground',
                )}
            >
                <Icon className='h-4 w-4 shrink-0' />
                <span className='min-w-0 flex-1 truncate'>{folder.name}</span>
                {unread > 0 && (
                    <span
                        className={cn(
                            'ml-auto shrink-0 rounded-full px-1.5 text-xs font-semibold tabular-nums',
                            isActive
                                ? 'text-foreground'
                                : 'text-muted-foreground group-hover/folder:text-foreground',
                        )}
                    >
                        {unread}
                    </span>
                )}
            </button>
            {deletable && (
                <button
                    type='button'
                    aria-label={`Eliminar carpeta ${folder.name}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                    className='absolute right-1.5 hidden h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-destructive group-hover/folder:flex'
                >
                    <Trash2 className='h-3.5 w-3.5' />
                </button>
            )}
        </div>
    );
}

interface FolderListProps {
    folders: MailFolder[] | undefined;
    isLoading: boolean;
    isError: boolean;
    activeFolder: string;
    activeTag: string | null;
    onSelect: (path: string) => void;
    onDelete: (folder: MailFolder) => void;
}

export function FolderList({
    folders,
    isLoading,
    isError,
    activeFolder,
    activeTag,
    onSelect,
    onDelete,
}: FolderListProps) {
    return (
        <div>
            <SectionHeader>Carpetas</SectionHeader>
            <div className='space-y-0.5'>
                {isLoading ? (
                    <div className='space-y-1 px-1 py-1'>
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} className='h-9 w-full rounded-md' />
                        ))}
                    </div>
                ) : isError ? (
                    <p className='px-3 py-2 text-sm text-destructive'>
                        No se pudieron cargar las carpetas.
                    </p>
                ) : !folders || folders.length === 0 ? (
                    <p className='px-3 py-2 text-sm text-muted-foreground'>
                        Sin carpetas.
                    </p>
                ) : (
                    folders.map((folder) => (
                        <FolderRow
                            key={folder.path}
                            folder={folder}
                            isActive={folder.path === activeFolder && !activeTag}
                            onSelect={() => onSelect(folder.path)}
                            onDelete={() => onDelete(folder)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
