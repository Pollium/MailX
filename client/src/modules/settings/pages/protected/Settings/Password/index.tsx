import PasswordForm from '@/modules/settings/components/PasswordForm';
import SettingsPage from '@/modules/settings/components/SettingsPage';
import Section from '@/shared/components/ui/Section';

const Password = () => (
    <SettingsPage title='Contraseña' note='Las demás sesiones abiertas se cierran al cambiarla.'>
        <Section title='Cambiar la contraseña'>
            <div className='p-4'>
                <PasswordForm submitLabel='Cambiar contraseña' />
            </div>
        </Section>
    </SettingsPage>
);

export default Password;
