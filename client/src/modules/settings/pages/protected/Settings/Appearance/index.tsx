import AppearanceForm from '@/modules/settings/components/AppearanceForm';
import SettingsPage from '@/modules/settings/components/SettingsPage';

const Appearance = () => (
    <SettingsPage title='Apariencia' note='Cómo se ve Mailu en este navegador.'>
        <AppearanceForm />
    </SettingsPage>
);

export default Appearance;
