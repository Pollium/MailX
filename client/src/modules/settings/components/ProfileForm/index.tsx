import FormCard from '@/shared/components/forms/FormCard';
import TextInput from '@/shared/components/forms/TextInput';
import { MySettings, meRoutes } from '@/modules/settings/contracts/settings';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

const ProfileForm = ({ me }: { me: MySettings }) => {
    const form = useForm(meRoutes.profile, {
        initial: { displayedName: me.displayedName ?? '' },
        onDone: () => notify.success('Nombre guardado.')
    });

    return (
        <FormCard title='Nombre' note='Así te ven quienes reciben tus correos.' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit}>
            <TextInput {...form.field('displayedName')} label='Nombre' placeholder='Tu nombre' />
        </FormCard>
    );
};

export default ProfileForm;
