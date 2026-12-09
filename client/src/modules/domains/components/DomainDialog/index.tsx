import FormDialog from '@/shared/components/forms/FormDialog';
import NumberInput from '@/shared/components/forms/NumberInput';
import QuotaInput from '@/shared/components/forms/QuotaInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import { domainCopy } from '@/modules/domains/i18n/errors';
import { Domain, domainRoutes } from '@/modules/domains/contracts/domain';
import { inputOf } from '@/modules/domains/utils/domainInput';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface DomainDialogProps{
    domain: Domain;
    onClose: () => void;
}

const UNLIMITED = -1;

const DomainDialog = ({ domain, onClose }: DomainDialogProps) => {
    const form = useForm(domainRoutes.update, {
        initial: inputOf(domain),
        path: { name: domain.name },
        copy: domainCopy,
        onDone: () => {
            notify.success('Dominio guardado.');
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            title={domain.name}
            submitLabel='Guardar'
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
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
