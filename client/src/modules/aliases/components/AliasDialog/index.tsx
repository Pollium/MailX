import FormDialog from '@/shared/components/forms/FormDialog';
import ListInput from '@/shared/components/forms/ListInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import { aliasCopy } from '@/modules/aliases/i18n/errors';
import { Alias, aliasRoutes } from '@/modules/aliases/contracts/alias';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface AliasDialogProps{
    alias: Alias | null;
    onClose: () => void;
}

const AliasDialog = ({ alias, onClose }: AliasDialogProps) => {
    const isNew = alias === null;
    const endpoint = isNew ? aliasRoutes.create : aliasRoutes.update;
    const form = useForm(endpoint, {
        initial: {
            email: alias?.email ?? '',
            destination: alias?.destination ?? [],
            comment: alias?.comment ?? '',
            wildcard: alias?.wildcard ?? false
        },
        path: { email: alias?.email },
        copy: aliasCopy,
        fieldOf: { 'Alias::Exists': 'email', 'Domain::NotFound': 'email' },
        onDone: () => {
            notify.success(isNew ? 'Alias creado.' : 'Alias guardado.');
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            title={isNew ? 'Nuevo alias' : alias.email}
            submitLabel={isNew ? 'Crear alias' : 'Guardar'}
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            {isNew ? <TextInput {...form.field('email')} label='Dirección' placeholder='ventas@ejemplo.com' autoFocus /> : null}
            <ListInput {...form.field('destination')} label='Entrega en' placeholder='ana@ejemplo.com, bruno@ejemplo.com' />
            <TextInput {...form.field('comment')} label='Comentario' placeholder='Opcional' />
            <Toggle {...form.field('wildcard')} label='Comodín' hint='% y _ en la dirección cuentan como comodines de SQL.' />
        </FormDialog>
    );
};

export default AliasDialog;
