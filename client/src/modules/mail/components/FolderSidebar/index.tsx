import * as React from 'react';
import { Button, ScrollShadow, Separator } from '@heroui/react';
import { PenSquare } from 'lucide-react';
import { notify } from '@/shared/services/toast';
import { ConfirmDeleteDialog } from '@/shared/components/crud/ConfirmDeleteDialog';
import { AccountSwitcher } from '@/shared/components/layout/AccountSwitcher';
import ThemeToggle from '@/shared/components/layout/ThemeToggle';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { useAuthStore } from '@/modules/auth/store/auth';
import { accountColor } from '@/shared/utils/account';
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
    const { logout, logoutAll } = useAuthActions();
    const several = useAuthStore((state) => state.accounts.length > 1);
    const [createOpen, setCreateOpen] = React.useState(false);
    const [createTagOpen, setCreateTagOpen] = React.useState(false);
    const [toDelete, setToDelete] = React.useState<MailFolder | null>(null);

    const deleteFolder = useDeleteFolder();

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            await deleteFolder.send(toDelete.path);
            notify.success('Carpeta eliminada.');
            // Si era la carpeta abierta (o una subcarpeta suya), volver a la bandeja
            // de entrada en vez de seguir pidiendo una ruta que ya no existe.
            const path = toDelete.path;
            const affected =
                activeFolder === path ||
                activeFolder.startsWith(`${path}/`) ||
                activeFolder.startsWith(`${path}.`);
            if (affected) {
                onSelect(folders?.find((f) => f.specialUse === 'inbox')?.path ?? 'INBOX');
            }
        } catch (err) {
            notify.error(errorMessage(err, 'No se pudo eliminar.'));
        } finally {
            setToDelete(null);
        }
    };

    return (
        <aside className='flex w-[15rem] shrink-0 flex-col border-r border-border bg-background'>
            <div className='relative flex items-center gap-1 px-2 py-2.5'>
                {/* Con varias cuentas, una franja con el color de la activa para ver
                    siempre desde qué buzón estás leyendo o escribiendo. */}
                {several && user ? (
                    <span
                        aria-hidden='true'
                        className='absolute inset-x-0 top-0 h-0.5'
                        style={{ backgroundColor: accountColor(user.email) }}
                    />
                ) : null}
                <div className='min-w-0 flex-1'>
                    <AccountSwitcher
                        user={user}
                        onLogout={logout}
                        onLogoutAll={logoutAll}
                        variant='full'
                    />
                </div>
                <ThemeToggle />
            </div>

            <ScrollShadow hideScrollBar className='min-h-0 flex-1 px-2 pb-2'>
                <FolderList
                    folders={folders}
                    isLoading={isLoading}
                    isError={isError}
                    activeFolder={activeFolder}
                    activeTag={activeTag}
                    onSelect={onSelect}
                    onDelete={setToDelete}
                    onCreate={() => setCreateOpen(true)}
                />

                <Separator className='my-3' />

                <TagList
                    tags={tags}
                    activeTag={activeTag}
                    onSelectTag={onSelectTag}
                    onCreate={() => setCreateTagOpen(true)}
                />
            </ScrollShadow>

            <div className='px-3 pb-3 pt-1'>
                <Button onPress={onCompose} fullWidth className='h-10 gap-2 rounded-xl'>
                    <PenSquare className='size-4' />
                    Nuevo correo
                </Button>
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
