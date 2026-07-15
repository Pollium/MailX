import * as React from 'react';
import { FolderPlus, PenSquare } from 'lucide-react';
import { toast } from 'sonner';
import type { MailFolder, MailTag } from '@/shared';

import { apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ConfirmDeleteDialog } from '@/components/crud/ConfirmDeleteDialog';
import { AccountSwitcher } from '@/components/layout/AccountSwitcher';
import { useDeleteFolder } from '@/features/mail/api';
import { FolderList } from '@/features/mail/FolderList';
import { TagList } from '@/features/mail/TagList';
import { CreateFolderDialog } from '@/features/mail/CreateFolderDialog';
import { CreateTagDialog } from '@/features/mail/CreateTagDialog';
import { QuotaBar } from '@/features/mail/QuotaBar';

interface FolderSidebarProps {
    folders: MailFolder[] | undefined;
    tags: MailTag[] | undefined;
    isLoading: boolean;
    isError: boolean;
    activeFolder: string;
    activeTag: string | null;
    onSelect: (path: string) => void;
    onSelectTag: (keyword: string | null) => void;
    onCompose: () => void;
}

export function FolderSidebar({
    folders,
    tags,
    isLoading,
    isError,
    activeFolder,
    activeTag,
    onSelect,
    onSelectTag,
    onCompose,
}: FolderSidebarProps) {
    const [createOpen, setCreateOpen] = React.useState(false);
    const [createTagOpen, setCreateTagOpen] = React.useState(false);
    const [toDelete, setToDelete] = React.useState<MailFolder | null>(null);

    const deleteFolder = useDeleteFolder();

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            await deleteFolder.mutateAsync(toDelete.path);
            toast.success('Carpeta eliminada.');
        } catch (err) {
            toast.error(apiErrorMessage(err, 'No se pudo eliminar.'));
        } finally {
            setToDelete(null);
        }
    };

    return (
        <aside className="flex w-64 shrink-0 flex-col border-r bg-card/40">
            <div className="border-b p-2">
                <AccountSwitcher variant="full" />
            </div>

            <div className="p-3">
                <Button
                    onClick={onCompose}
                    className="h-11 w-full justify-start gap-3 rounded-xl px-4 text-sm font-medium shadow-sm"
                >
                    <PenSquare className="h-4 w-4" />
                    Redactar
                </Button>
            </div>

            <nav className="flex-1 space-y-4 overflow-y-auto px-2 pb-3 scrollbar-thin">
                <FolderList
                    folders={folders}
                    isLoading={isLoading}
                    isError={isError}
                    activeFolder={activeFolder}
                    activeTag={activeTag}
                    onSelect={onSelect}
                    onDelete={setToDelete}
                />
                <TagList
                    tags={tags}
                    activeTag={activeTag}
                    onSelectTag={onSelectTag}
                    onCreate={() => setCreateTagOpen(true)}
                />
            </nav>

            <div className="border-t p-2">
                <button
                    type="button"
                    onClick={() => setCreateOpen(true)}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                    <FolderPlus className="h-4 w-4" />
                    Nueva carpeta
                </button>
            </div>

            <QuotaBar />

            <CreateFolderDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                folders={folders}
            />
            <CreateTagDialog open={createTagOpen} onOpenChange={setCreateTagOpen} />

            <ConfirmDeleteDialog
                item={toDelete}
                onOpenChange={(open) => !open && setToDelete(null)}
                onConfirm={confirmDelete}
                pending={deleteFolder.isPending}
                title="¿Eliminar carpeta?"
                describe={(f) => (
                    <>Se eliminará «{f.name}» y su contenido. Esta acción no se puede deshacer.</>
                )}
            />
        </aside>
    );
}
