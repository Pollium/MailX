import { PasswordChangeForm } from '@/shared/components/ui/PasswordChangeForm';
import { SettingsHeader } from '@/modules/settings/components/primitives';

export const PasswordSection = () => (
    <div>
        <SettingsHeader
            title='Contraseña'
            description='Cambia la contraseña de acceso a tu cuenta.'
        />
        <div className='rounded-xl border bg-card p-5'>
            <div className='max-w-sm'>
                <PasswordChangeForm
                    submitLabel='Cambiar contraseña'
                    newPasswordDescription='Mínimo 8 caracteres.'
                />
            </div>
        </div>
    </div>
);
