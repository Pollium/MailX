import FormDialog from '@/shared/components/forms/FormDialog';
import TextInput from '@/shared/components/forms/TextInput';
import { alternativeCopy } from '@/modules/alternatives/i18n/errors';
import { alternativeRoutes } from '@/modules/alternatives/contracts/alternative';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

const AlternativeDialog = ({ onClose }: { onClose: () => void }) => {
    const form = useForm(alternativeRoutes.create, {
        initial: { name: '', domain: '' },
        copy: alternativeCopy,
        fieldOf: { 'Alternative::Exists': 'name', 'Domain::NotFound': 'domain' },
        onDone: (_, { name }) => {
            notify.success(`${name} ya entrega en su dominio.`);
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            title='Nuevo dominio alternativo'
            submitLabel='Crear'
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            <TextInput {...form.field('name')} label='Dominio alternativo' placeholder='ejemplo.es' autoFocus />
            <TextInput {...form.field('domain')} label='Entrega en' placeholder='ejemplo.com' hint='El correo para el alternativo llega a este dominio.' />
        </FormDialog>
    );
};

export default AlternativeDialog;
