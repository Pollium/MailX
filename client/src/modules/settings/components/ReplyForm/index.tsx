import DateInput from '@/shared/components/forms/DateInput';
import FormCard from '@/shared/components/forms/FormCard';
import TextAreaInput from '@/shared/components/forms/TextAreaInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import { MySettings, meRoutes } from '@/modules/settings/contracts/settings';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

const ReplyForm = ({ me }: { me: MySettings }) => {
    const form = useForm(meRoutes.reply, {
        initial: {
            replyEnabled: me.replyEnabled,
            replySubject: me.replySubject ?? '',
            replyBody: me.replyBody ?? '',
            replyStartdate: me.replyStartdate,
            replyEnddate: me.replyEnddate
        },
        onDone: (_, { replyEnabled }) => notify.success(replyEnabled ? 'Respuesta automática activada.' : 'Respuesta automática guardada.')
    });

    return (
        <FormCard title='Mientras no estás' note='Se responde una vez a cada remitente.' submitting={form.submitting} submitError={form.submitError} onSubmit={form.handleSubmit}>
            <Toggle {...form.field('replyEnabled')} label='Responder automáticamente' />
            <div className='grid grid-cols-2 gap-3'>
                <DateInput {...form.field('replyStartdate')} label='Desde' />
                <DateInput {...form.field('replyEnddate')} label='Hasta' />
            </div>
            <TextInput {...form.field('replySubject')} label='Asunto' placeholder='Fuera de la oficina' />
            <TextAreaInput {...form.field('replyBody')} label='Mensaje' placeholder='Gracias por escribir. Vuelvo el…' />
        </FormCard>
    );
};

export default ReplyForm;
