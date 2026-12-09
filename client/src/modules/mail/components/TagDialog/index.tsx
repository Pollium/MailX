import FormDialog from '@/shared/components/forms/FormDialog';
import TextInput from '@/shared/components/forms/TextInput';
import ColorSwatches from '@/modules/mail/components/ColorSwatches';
import { mailRoutes } from '@/modules/mail/contracts/mail';
import { mailCopy } from '@/modules/mail/i18n/errors';
import { DEFAULT_TAG_COLOR } from '@/modules/mail/utils/tags';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface TagDialogProps{
    onClose: () => void;
}

const TagDialog = ({ onClose }: TagDialogProps) => {
    const form = useForm(mailRoutes.createTag, {
        initial: { name: '', color: DEFAULT_TAG_COLOR },
        copy: mailCopy,
        onDone: (tag) => {
            notify.success(`Etiqueta «${tag.name}» creada.`);
            onClose();
        }
    });

    return (
        <FormDialog isOpen title='Nueva etiqueta' width='sm' submitLabel='Crear etiqueta' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit} onClose={onClose}>
            <TextInput {...form.field('name')} label='Nombre' placeholder='Facturas' autoFocus />
            <ColorSwatches {...form.field('color')} label='Color' />
        </FormDialog>
    );
};

export default TagDialog;
