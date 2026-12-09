import FormDialog from '@/shared/components/forms/FormDialog';
import NumberInput from '@/shared/components/forms/NumberInput';
import QuotaInput from '@/shared/components/forms/QuotaInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { Domain, DomainInput, domainRoutes } from '@/modules/domains/contracts/domain';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface DomainDialogProps{
    domain: Domain | null;
    onClose: () => void;
}

const UNLIMITED = -1;

const inputOf = (domain: Domain | null): DomainInput => ({
    name: domain?.name ?? '',
    comment: domain?.comment ?? '',
    maxUsers: domain?.maxUsers ?? UNLIMITED,
    maxAliases: domain?.maxAliases ?? UNLIMITED,
    maxQuotaBytes: domain?.maxQuotaBytes ?? 0,
    signupEnabled: domain?.signupEnabled ?? false
});

const DomainDialog = ({ domain, onClose }: DomainDialogProps) => {
    const isNew = domain === null;
    const endpoint = isNew ? domainRoutes.create : domainRoutes.update;
    const form = useForm(endpoint, {
        initial: inputOf(domain),
        path: { name: domain?.name },
        copy: domainCopy,
        fieldOf: { 'Domain::Exists': 'name' },
        onDone: () => {
            notify.success(isNew ? 'Dominio creado.' : 'Dominio guardado.');
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            title={isNew ? 'Nuevo dominio' : domain.name}
            submitLabel={isNew ? 'Crear dominio' : 'Guardar'}
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            {isNew ? <TextInput {...form.field('name')} label='Dominio' placeholder='ejemplo.com' autoFocus /> : null}
            <TextInput {...form.field('comment')} label='Comentario' placeholder='Opcional' />
            <div className='grid grid-cols-2 gap-3'>
                <NumberInput {...form.field('maxUsers')} label='Usuarios' hint='-1 sin límite' minValue={UNLIMITED} />
                <NumberInput {...form.field('maxAliases')} label='Alias' hint='-1 sin límite' minValue={UNLIMITED} />
            </div>
            <QuotaInput {...form.field('maxQuotaBytes')} label='Cuota máxima por buzón' />
            <Toggle {...form.field('signupEnabled')} label='Registro abierto' hint='Cualquiera puede crear una cuenta en este dominio.' />
        </FormDialog>
    );
};

export default DomainDialog;
