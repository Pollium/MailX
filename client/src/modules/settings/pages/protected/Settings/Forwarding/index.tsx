import MeState from '@/modules/settings/components/MeState';
import ForwardForm from '@/modules/settings/components/ForwardForm';
import SettingsPage from '@/modules/settings/components/SettingsPage';

const Forwarding = () => (
    <SettingsPage title='Reenvío' note='Envía una copia de tu correo a otra dirección.'>
        <MeState>{(me) => <ForwardForm me={me} />}</MeState>
    </SettingsPage>
);

export default Forwarding;
