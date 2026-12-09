import DateInput from '@/shared/components/forms/DateInput';
import FormDialog from '@/shared/components/forms/FormDialog';
import FormGroup from '@/shared/components/forms/FormGroup';
import ListInput from '@/shared/components/forms/ListInput';
import NumberInput from '@/shared/components/forms/NumberInput';
import QuotaInput from '@/shared/components/forms/QuotaInput';
import TextInput from '@/shared/components/forms/TextInput';
import Toggle from '@/shared/components/forms/Toggle';
import { userCopy } from '@/modules/users/i18n/errors';
import { User, UserInput, userRoutes } from '@/modules/users/contracts/user';
import { useSession } from '@/shared/hooks/routing/useSession';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';

interface UserDialogProps{
    user: User | null;
    onClose: () => void;
}

const SPAM_THRESHOLD = 80;

const inputOf = (user: User | null): UserInput => ({
    email: user?.email ?? '',
    rawPassword: '',
    displayedName: user?.displayedName ?? '',
    comment: user?.comment ?? '',
    quotaBytes: user?.quotaBytes ?? 0,
    globalAdmin: user?.globalAdmin ?? false,
    enabled: user?.enabled ?? true,
    changePwNextLogin: user?.changePwNextLogin ?? false,
    enableImap: user?.enableImap ?? true,
    enablePop: user?.enablePop ?? true,
    allowSpoofing: user?.allowSpoofing ?? false,
    forwardEnabled: user?.forwardEnabled ?? false,
    forwardDestination: user?.forwardDestination ?? [],
    forwardKeep: user?.forwardKeep ?? true,
    replyEnabled: user?.replyEnabled ?? false,
    replySubject: user?.replySubject ?? '',
    replyBody: user?.replyBody ?? '',
    replyStartdate: user?.replyStartdate ?? null,
    replyEnddate: user?.replyEnddate ?? null,
    spamEnabled: user?.spamEnabled ?? true,
    spamMarkAsRead: user?.spamMarkAsRead ?? false,
    spamThreshold: user?.spamThreshold ?? SPAM_THRESHOLD
});

const UserDialog = ({ user, onClose }: UserDialogProps) => {
    const { isGlobalAdmin } = useSession();
    const isNew = user === null;
    const endpoint = isNew ? userRoutes.create : userRoutes.update;
    const form = useForm(endpoint, {
        initial: inputOf(user),
        path: { email: user?.email },
        copy: userCopy,
        fieldOf: { 'User::Exists': 'email', 'Domain::NotFound': 'email' },
        onDone: () => {
            notify.success(isNew ? 'Usuario creado.' : 'Usuario guardado.');
            onClose();
        }
    });

    return (
        <FormDialog
            isOpen
            width='lg'
            title={isNew ? 'Nuevo usuario' : user.email}
            submitLabel={isNew ? 'Crear usuario' : 'Guardar'}
            submitting={form.submitting}
            submitError={form.submitError}
            onSubmit={form.handleSubmit}
            onClose={onClose}
        >
            <FormGroup title='Cuenta'>
                {isNew ? <TextInput {...form.field('email')} label='Email' type='email' placeholder='nombre@ejemplo.com' autoFocus /> : null}
                <TextInput {...form.field('rawPassword')} label='Contraseña' type='password' autoComplete='new-password' placeholder={isNew ? '' : 'Déjala vacía para no cambiarla'} />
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
