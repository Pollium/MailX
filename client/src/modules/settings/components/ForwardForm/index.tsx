import FormCard from '@/shared/components/forms/FormCard';
import ListInput from '@/shared/components/forms/ListInput';
import Toggle from '@/shared/components/forms/Toggle';
import { MySettings, meRoutes } from '@/modules/settings/contracts/settings';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

const ForwardForm = ({ me }: { me: MySettings }) => {
    const form = useForm(meRoutes.forward, {
        initial: { forwardEnabled: me.forwardEnabled, forwardKeep: me.forwardKeep, forwardDestination: me.forwardDestination },
        onDone: () => notify.success('Reenvío guardado.')
    });

    return (
        <FormCard title='Reenviar el correo' note='Cada mensaje que llega se envía también a estas direcciones.' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit}>
            <Toggle {...form.field('forwardEnabled')} label='Reenviar' />
            <ListInput {...form.field('forwardDestination')} label='Destinos' placeholder='otra@ejemplo.com' />
            <Toggle {...form.field('forwardKeep')} label='Guardar también una copia aquí' />
        </FormCard>
    );
};

export default ForwardForm;
