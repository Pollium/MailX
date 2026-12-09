import FormDialog from '@/shared/components/forms/FormDialog';
import SelectInput from '@/shared/components/forms/SelectInput';
import TextInput from '@/shared/components/forms/TextInput';
import { MailFolder, mailRoutes } from '@/modules/mail/contracts/mail';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { labelOf } from '@/modules/mail/utils/folders';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface FolderDialogProps{
    folders: MailFolder[];
    onClose: () => void;
}

const INDENT = '   ';

const FolderDialog = ({ folders, onClose }: FolderDialogProps) => {
    const form = useForm(mailRoutes.createFolder, {
        initial: { name: '', parent: '' },
        copy: mailCopy,
        onDone: (_, { name }) => {
            notify.success(`Carpeta «${name}» creada.`);
            onClose();
        }
    });

    const parents = [
        { value: '', label: 'Ninguna' },
        ...folders.filter((folder) => folder.specialUse !== 'trash').map((folder) => ({ value: folder.path, label: `${INDENT.repeat(folder.level)}${labelOf(folder)}` }))
    ];

    return (
        <FormDialog isOpen title='Nueva carpeta' width='sm' submitLabel='Crear carpeta' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit} onClose={onClose}>
            <TextInput {...form.field('name')} label='Nombre' placeholder='Proyectos' autoFocus />
            <SelectInput {...form.field('parent')} label='Dentro de' options={parents} />
        </FormDialog>
    );
};

export default FolderDialog;
