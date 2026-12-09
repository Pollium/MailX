import NavGroup from '@/shared/components/layout/NavGroup';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import RowMenu from '@/shared/components/ui/RowMenu';
import Tool from '@/shared/components/ui/Tool';
import FolderDialog from '@/modules/mail/components/FolderDialog';
import FolderEntry from '@/modules/mail/components/FolderEntry';
import TagDialog from '@/modules/mail/components/TagDialog';
import TagEntry from '@/modules/mail/components/TagEntry';
import { MailFolder, MailTag, mailRoutes } from '@/modules/mail/contracts/mail';
import { useMailbox } from '@/modules/mail/hooks/useMailbox';
import { isMailPath } from '@/modules/auth/hooks/useAccountSwitch';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { INBOX, customFolders, labelOf, specialFolders } from '@/modules/mail/utils/folders';
import { notify } from '@/shared/services/toast';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

type Doomed = { folder: MailFolder } | { tag: MailTag };

const REMOVE = [{ id: 'remove', label: 'Eliminar', icon: Trash2, isDanger: true }];

const MailboxNav = () => {
    const { view, linkTo, go } = useMailbox();
    const isMail = isMailPath(useLocation().pathname);
    const folders = useQuery(mailRoutes.folders);
    const tags = useQuery(mailRoutes.tags);
    const removeFolder = useMutation(mailRoutes.removeFolder, { invalidates: [mailRoutes.folders] });
    const removeTag = useMutation(mailRoutes.removeTag, { invalidates: [mailRoutes.tags] });
    const [creating, setCreating] = useState<'folder' | 'tag' | null>(null);
    const [doomed, setDoomed] = useState<Doomed | null>(null);
    const list = folders.data ?? [];

    const remove = async (target: Doomed) => {
        try{
            if('folder' in target){
                await removeFolder.run({ query: { path: target.folder.path } });
                if(view.folder === target.folder.path) go({ folder: INBOX, tag: null, search: '', page: 0, open: null }, true);
            }else{
                await removeTag.run({ query: { keyword: target.tag.keyword } });
                if(view.tag === target.tag.keyword) go({ tag: null }, true);
            }
            notify.success('folder' in target ? `Carpeta «${labelOf(target.folder)}» eliminada.` : `Etiqueta «${target.tag.name}» eliminada.`);
            setDoomed(null);
        }catch(error: unknown){
            notify.failure(error, mailCopy);
        }
    };

    const entry = (folder: MailFolder, isCustom: boolean) => (
        <FolderEntry
            key={folder.path}
            folder={folder}
            to={linkTo({ folder: folder.path })}
            isActive={isMail && view.folder === folder.path && view.tag === null}
            menu={isCustom ? <RowMenu label={`Acciones de ${folder.name}`} actions={REMOVE} onAction={() => setDoomed({ folder })} /> : undefined}
        />
    );

    return (
        <>
            {folders.error === undefined ? null : (
                <button type='button' onClick={folders.reload} className='rounded-md px-2 py-1 text-start text-xs text-muted hover:bg-hover'>
                    No se pudieron cargar las carpetas. Reintentar
                </button>
            )}
            <div className='flex flex-col gap-px'>{specialFolders(list).map((folder) => entry(folder, false))}</div>
            <NavGroup title='Carpetas' action={<Tool icon={Plus} hint='Nueva carpeta' onPress={() => setCreating('folder')} />}>
                {customFolders(list).map((folder) => entry(folder, true))}
            </NavGroup>
            <NavGroup title='Etiquetas' action={<Tool icon={Plus} hint='Nueva etiqueta' onPress={() => setCreating('tag')} />}>
                {(tags.data ?? []).map((tag) => (
                    <TagEntry
                        key={tag.keyword}
                        tag={tag}
                        to={linkTo({ folder: isMail ? view.folder : INBOX, tag: tag.keyword })}
                        isActive={isMail && view.tag === tag.keyword}
                        menu={<RowMenu label={`Acciones de ${tag.name}`} actions={REMOVE} onAction={() => setDoomed({ tag })} />}
                    />
                ))}
            </NavGroup>
            {creating === 'folder' ? <FolderDialog folders={list} onClose={() => setCreating(null)} /> : null}
            {creating === 'tag' ? <TagDialog onClose={() => setCreating(null)} /> : null}
            <ConfirmDialog
                isOpen={doomed !== null}
                title={doomed !== null && 'folder' in doomed ? 'Eliminar carpeta' : 'Eliminar etiqueta'}
                confirmLabel='Eliminar'
                isBusy={removeFolder.loading || removeTag.loading}
                onConfirm={() => doomed !== null && void remove(doomed)}
                onClose={() => setDoomed(null)}
            >
                {doomed === null ? null : 'folder' in doomed
                    ? `Se eliminará «${labelOf(doomed.folder)}» con todos sus mensajes. No se puede deshacer.`
                    : `«${doomed.tag.name}» desaparecerá de la barra lateral y de los mensajes.`}
            </ConfirmDialog>
        </>
    );
};

export default MailboxNav;
