import FormCard from '@/shared/components/forms/FormCard';
import NumberInput from '@/shared/components/forms/NumberInput';
import Toggle from '@/shared/components/forms/Toggle';
import { MySettings, meRoutes } from '@/modules/settings/contracts/settings';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

const SpamForm = ({ me }: { me: MySettings }) => {
    const form = useForm(meRoutes.spam, {
        initial: { spamEnabled: me.spamEnabled, spamThreshold: me.spamThreshold },
        onDone: () => notify.success('Antispam guardado.')
    });

    return (
        <FormCard title='Filtro' note='El correo que pasa del umbral va a la carpeta de spam.' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit}>
            <Toggle {...form.field('spamEnabled')} label='Filtrar el spam' />
            <NumberInput {...form.field('spamThreshold')} label='Umbral' hint='De 0 a 100. Más bajo filtra más.' minValue={0} />
        </FormCard>
    );
};

export default SpamForm;
