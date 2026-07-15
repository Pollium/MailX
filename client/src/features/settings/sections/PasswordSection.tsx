import { PasswordChangeForm } from '@/components/ui/password-change-form';
import { SettingsHeader } from '@/features/settings/components';

export function PasswordSection() {
    return (
        <div>
            <SettingsHeader
                title="Contraseña"
                description="Cambia la contraseña de acceso a tu cuenta."
            />
            <div className="rounded-xl border bg-card p-5">
                <div className="max-w-sm">
                    <PasswordChangeForm
                        submitLabel="Cambiar contraseña"
                        newPasswordDescription="Mínimo 8 caracteres."
                    />
                </div>
            </div>
        </div>
    );
}
