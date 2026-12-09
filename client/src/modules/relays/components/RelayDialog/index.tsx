import FormDialog from '@/shared/components/forms/FormDialog';
import TextInput from '@/shared/components/forms/TextInput';
import { relayCopy } from '@/modules/relays/i18n/errors';
import { Relay, relayRoutes } from '@/modules/relays/contracts/relay';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface RelayDialogProps{
    relay: Relay | null;
    onClose: () => void;
}

const RelayDialog = ({ relay, onClose }: RelayDialogProps) => {
    const isNew = relay === null;
    const endpoint = isNew ? relayRoutes.create : relayRoutes.update;
    const form = useForm(endpoint, {
        initial: { name: relay?.name ?? '', smtp: relay?.smtp ?? '', comment: relay?.comment ?? '' },
        path: { name: relay?.name },
        copy: relayCopy,
        fieldOf: { 'Relay::Exists': 'name' },
        onDone: () => {
            notify.success(isNew ? 'Relay creado.' : 'Relay guardado.');
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            title={isNew ? 'Nuevo relay' : relay.name}
            submitLabel={isNew ? 'Crear relay' : 'Guardar'}
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            {isNew ? <TextInput {...form.field('name')} label='Dominio' placeholder='legacy.ejemplo.com' autoFocus /> : null}
            <TextInput {...form.field('smtp')} label='Servidor SMTP' placeholder='smtp.proveedor.net:587' hint='Vacío entrega por el registro MX del dominio.' />
            <TextInput {...form.field('comment')} label='Comentario' placeholder='Opcional' />
        </FormDialog>
    );
};

export default RelayDialog;
