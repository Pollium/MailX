import DateInput from '@/shared/components/forms/DateInput';
import FormDialog from '@/shared/components/forms/FormDialog';
import FormGroup from '@/shared/components/forms/FormGroup';
import ListInput from '@/shared/components/forms/ListInput';
import NumberInput from '@/shared/components/forms/NumberInput';
import QuotaInput from '@/shared/components/forms/QuotaInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import { userCopy } from '@/modules/users/i18n/errors';
import { User, userRoutes } from '@/modules/users/contracts/user';
import { inputOf } from '@/modules/users/utils/userInput';
import { useSession } from '@/shared/hooks/routing/useSession';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface UserDialogProps{
    user: User;
    onClose: () => void;
}

const UserDialog = ({ user, onClose }: UserDialogProps) => {
    const { isGlobalAdmin } = useSession();
    const form = useForm(userRoutes.update, {
        initial: inputOf(user),
        path: { email: user.email },
        copy: userCopy,
        onDone: () => {
            notify.success('Usuario guardado.');
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            width='lg'
            title={user.email}
            submitLabel='Guardar'
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            <FormGroup title='Cuenta'>
                <TextInput {...form.field('rawPassword')} label='Contraseña' type='password' autoComplete='new-password' placeholder='Déjala vacía para no cambiarla' />
                <div className='grid grid-cols-2 gap-3'>
                    <TextInput {...form.field('displayedName')} label='Nombre' placeholder='Opcional' />
                    <QuotaInput {...form.field('quotaBytes')} label='Cuota' />
                </div>
                <TextInput {...form.field('comment')} label='Comentario' placeholder='Opcional' />
                <Toggle {...form.field('enabled')} label='Activo' hint='Sin activar no puede entrar ni recibir correo.' />
                <Toggle {...form.field('enableImap')} label='IMAP' />
                <Toggle {...form.field('enablePop')} label='POP3' />
                <Toggle {...form.field('allowSpoofing')} label='Enviar como otras direcciones' />
                <Toggle {...form.field('changePwNextLogin')} label='Cambiar la contraseña al entrar' />
                {isGlobalAdmin ? <Toggle {...form.field('globalAdmin')} label='Administrador global' hint='Administra todos los dominios y el servidor.' /> : null}
            </FormGroup>
            <FormGroup title='Reenvío'>
                <Toggle {...form.field('forwardEnabled')} label='Reenviar el correo' />
                <ListInput {...form.field('forwardDestination')} label='Destinos' placeholder='alguien@ejemplo.com' />
                <Toggle {...form.field('forwardKeep')} label='Guardar también una copia aquí' />
            </FormGroup>
            <FormGroup title='Respuesta automática'>
                <Toggle {...form.field('replyEnabled')} label='Responder automáticamente' />
                <TextInput {...form.field('replySubject')} label='Asunto' placeholder='Opcional' />
                <TextInput {...form.field('replyBody')} label='Mensaje' placeholder='Opcional' />
                <div className='grid grid-cols-2 gap-3'>
                    <DateInput {...form.field('replyStartdate')} label='Desde' />
                    <DateInput {...form.field('replyEnddate')} label='Hasta' />
                </div>
            </FormGroup>
            <FormGroup title='Antispam'>
                <Toggle {...form.field('spamEnabled')} label='Filtrar el spam' />
                <Toggle {...form.field('spamMarkAsRead')} label='Marcar el spam como leído' />
                <NumberInput {...form.field('spamThreshold')} label='Umbral' hint='De 0 a 100. Más bajo filtra más.' minValue={0} />
            </FormGroup>
        </FormDialog>
    );
};

export default UserDialog;
