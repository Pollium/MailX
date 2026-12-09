import InsetField from '@/shared/components/forms/InsetField';
import InsetGroup from '@/shared/components/forms/InsetGroup';
import InsetLimit from '@/shared/components/forms/InsetLimit';
import InsetToggle from '@/shared/components/forms/InsetToggle';
import StepsPage, { Step } from '@/shared/components/layout/StepsPage';
import PasswordStrength from '@/shared/components/ui/PasswordStrength';
import { UserInput, userRoutes } from '@/modules/users/contracts/user';
import { userCopy } from '@/modules/users/i18n/errors';
import { inputOf, validateNewUser } from '@/modules/users/utils/userInput';
import { useSession } from '@/shared/hooks/routing/useSession';
import { useSteps } from '@/shared/hooks/useSteps';
import { notify } from '@/shared/services/toast';
import { ApiError } from '@pollium/readable-react/http/ApiError';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useNavigate } from 'react-router-dom';

const MB = 1024 * 1024;

const STEPS: Step[] = [
    { name: 'Cuenta', heading: 'Crea la cuenta', description: 'La dirección y la contraseña con las que entrará en su correo.' },
    { name: 'Buzón', heading: 'Prepara el buzón', description: 'Cuánto espacio tiene y cómo puede leer el correo.' },
    { name: 'Permisos', heading: 'Últimos detalles', description: 'Todo esto se puede cambiar más tarde.' }
];

const FIELDS: (keyof UserInput & string)[][] = [
    ['email', 'rawPassword', 'displayedName'],
    ['quotaBytes', 'enabled', 'enableImap', 'enablePop'],
    ['allowSpoofing', 'changePwNextLogin', 'globalAdmin', 'comment']
];

const FIELD_OF = { 'User::Exists': 'email', 'Domain::NotFound': 'email' } as const;

const NewUser = () => {
    const navigate = useNavigate();
    const { isGlobalAdmin } = useSession();
    const create = useMutation(userRoutes.create);
    const form = useForm({
        initial: inputOf(null),
        validate: validateNewUser,
        copy: userCopy,
        fieldOf: FIELD_OF,
        submit: (body: UserInput) => create.run({ body: { ...body, email: body.email.trim().toLowerCase() } }),
        onFail: (error) => {
            const field = error instanceof ApiError ? FIELD_OF[error.code as keyof typeof FIELD_OF] : undefined;
            if(field !== undefined) steps.showField(field);
        },
        onDone: (_, { email }) => {
            const address = email.trim().toLowerCase();
            notify.success(`${address} ya tiene buzón.`);
            void navigate(`/users?peek=${encodeURIComponent(address)}`);
        }
    });
    const steps = useSteps(FIELDS, form.validateFields, form.handleSubmit);

    return (
        <StepsPage
            title='Nuevo usuario'
            back={{ to: '/users', label: 'Usuarios' }}
            steps={STEPS}
            step={steps.step}
            submitLabel='Crear usuario'
            submitting={form.submitting}
            submitError={form.submitError}
            onPrevious={steps.previous}
            onSubmit={steps.onSubmit}
        >
            {steps.step === 0 ? (
                <InsetGroup footer='El dominio de la dirección tiene que existir en este servidor.'>
                    <InsetField {...form.field('email')} label='Dirección' type='email' placeholder='nombre@ejemplo.com' autoComplete='off' autoFocus />
                    <InsetField {...form.field('rawPassword')} label='Contraseña' type='password' autoComplete='new-password' placeholder='Obligatoria' below={<PasswordStrength password={form.watch('rawPassword')} />} />
                    <InsetField {...form.field('displayedName')} label='Nombre' placeholder='Opcional' />
                </InsetGroup>
            ) : null}
            {steps.step === 1 ? (
                <>
                    <InsetGroup footer='Déjalo vacío para no poner límite.'>
                        <InsetLimit {...form.field('quotaBytes')} label='Espacio' unlimited={0} scale={MB} unit='MB' />
                    </InsetGroup>
                    <InsetGroup title='Acceso'>
                        <InsetToggle {...form.field('enabled')} label='Cuenta activa' hint='Sin activar no puede entrar ni recibir correo.' />
                        <InsetToggle {...form.field('enableImap')} label='IMAP' hint='Para clientes como Thunderbird o Mail.' />
                        <InsetToggle {...form.field('enablePop')} label='POP3' hint='Descarga el correo y lo borra del servidor.' />
                    </InsetGroup>
                </>
            ) : null}
            {steps.step === 2 ? (
                <>
                    <InsetGroup>
                        <InsetToggle {...form.field('changePwNextLogin')} label='Cambiar la contraseña al entrar' hint='Pídele que elija la suya la primera vez.' />
                        <InsetToggle {...form.field('allowSpoofing')} label='Enviar como otras direcciones' />
                        {isGlobalAdmin ? <InsetToggle {...form.field('globalAdmin')} label='Administrador global' hint='Administra todos los dominios y el servidor.' /> : null}
                    </InsetGroup>
                    <InsetGroup>
                        <InsetField {...form.field('comment')} label='Comentario' placeholder='Opcional' />
                    </InsetGroup>
                </>
            ) : null}
        </StepsPage>
    );
};

export default NewUser;
