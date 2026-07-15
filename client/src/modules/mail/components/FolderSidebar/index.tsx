import * as React from 'react';
import { Button } from '@heroui/react';
import { FolderPlus, PenSquare } from 'lucide-react';
import { notify } from '@/shared/services/toast';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { AccountSwitcher } from '@/shared/components/layout/AccountSwitcher';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { errorMessage } from '@/modules/mail/utils';
import { useDeleteFolder } from '@/modules/mail/hooks/useMail';
import { FolderList } from '@/modules/mail/components/FolderList';
import { TagList } from '@/modules/mail/components/TagList';
import { CreateFolderDialog } from '@/modules/mail/components/CreateFolderDialog';
import { CreateTagDialog } from '@/modules/mail/components/CreateTagDialog';
import { QuotaBar } from '@/modules/mail/components/QuotaBar';
import type { MailFolder, MailTag } from '@/modules/mail/contracts/mail';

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
    const { user } = useSession();
    const { logout } = useAuthActions();
    const [createOpen, setCreateOpen] = React.useState(false);
    const [createTagOpen, setCreateTagOpen] = React.useState(false);
    const [toDelete, setToDelete] = React.useState<MailFolder | null>(null);

    const deleteFolder = useDeleteFolder();

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            await deleteFolder.send(toDelete.path);
            notify.success('Carpeta eliminada.');
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo eliminar.'));
        } finally {
            setToDelete(null);
        }
    };

    return (
        <aside className='flex w-64 shrink-0 flex-col border-r bg-card/40'>
            <div className='border-b p-2'>
                <AccountSwitcher user={user} onLogout={logout} variant='full' />
            </div>

            <div className='p-3'>
                <Button
                    onPress={onCompose}
                    fullWidth
                    className='h-11 justify-start gap-3 rounded-xl px-4 text-sm font-medium shadow-sm'
                >
                    <PenSquare className='h-4 w-4' />
                    Redactar
                </Button>
            </div>

            <nav className='flex-1 space-y-4 overflow-y-auto px-2 pb-3 scrollbar-thin'>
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

            <div className='border-t p-2'>
                <button
                    type='button'
                    onClick={() => setCreateOpen(true)}
                    className='flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground'
                >
                    <FolderPlus className='h-4 w-4' />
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
                pending={deleteFolder.loading}
                title='¿Eliminar carpeta?'
                describe={(f) => (
                    <>
                        Se eliminará «{f.name}» y su contenido. Esta acción no se puede
                        deshacer.
                    </>
                )}
            />
        </aside>
    );
}
