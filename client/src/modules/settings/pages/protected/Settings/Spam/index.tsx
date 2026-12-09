import MeState from '@/modules/settings/components/MeState';
import SpamForm from '@/modules/settings/components/SpamForm';
import SettingsPage from '@/modules/settings/components/SettingsPage';

const Spam = () => (
    <SettingsPage title='Antispam' note='Cuánto filtra el correo no deseado.'>
        <MeState>{(me) => <SpamForm me={me} />}</MeState>
    </SettingsPage>
);

export default Spam;
