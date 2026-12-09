import FormFooter from '@/shared/components/forms/FormFooter';
import TextInput from '@/shared/components/forms/TextInput';
import PasswordStrength from '@/shared/components/ui/PasswordStrength';
import { passwordCopy } from '@/modules/settings/i18n/errors';
import { meRoutes } from '@/modules/settings/contracts/settings';
import { PasswordForm as PasswordValues, validatePasswordForm } from '@/modules/settings/utils/passwordForm';
import { notify } from '@/shared/services/toast';
import { useForm } from '@pollium/readable-react/forms/useForm';
import { call } from '@pollium/readable-react/http/call';

interface PasswordFormProps{
    submitLabel: string;
    onDone?: () => void;
}

const EMPTY: PasswordValues = { currentPassword: '', newPassword: '', confirmPassword: '' };

const PasswordForm = ({ submitLabel, onDone }: PasswordFormProps) => {
    const form = useForm({
        initial: EMPTY,
        validate: validatePasswordForm,
        copy: passwordCopy,
        fieldOf: { 'Password::WrongCurrent': 'currentPassword', 'Password::TooShort': 'newPassword' },
        submit: ({ currentPassword, newPassword }: PasswordValues) => call(meRoutes.password, { body: { currentPassword, newPassword } }),
        onDone: () => {
            notify.success('Contraseña cambiada.');
            form.reset(EMPTY);
            onDone?.();
        }
    });

    return (
        <form noValidate onSubmit={form.handleSubmit} className='flex flex-col gap-4'>
            <TextInput {...form.field('currentPassword')} label='Contraseña actual' type='password' autoComplete='current-password' />
            <div className='flex flex-col gap-2'>
                <TextInput {...form.field('newPassword')} label='Nueva contraseña' type='password' autoComplete='new-password' hint='Al menos 8 caracteres.' />
                <PasswordStrength password={form.watch('newPassword')} />
            </div>
            <TextInput {...form.field('confirmPassword')} label='Repite la nueva contraseña' type='password' autoComplete='new-password' />
            <FormFooter submitLabel={submitLabel} submitting={form.submitting} submitError={form.submitError} />
        </form>
    );
};

export default PasswordForm;
