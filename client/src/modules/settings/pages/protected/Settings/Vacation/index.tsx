import MeState from '@/modules/settings/components/MeState';
import ReplyForm from '@/modules/settings/components/ReplyForm';
import SettingsPage from '@/modules/settings/components/SettingsPage';

const Vacation = () => (
    <SettingsPage title='Respuesta automática' note='Contesta por ti mientras estás fuera.'>
        <MeState>{(me) => <ReplyForm me={me} />}</MeState>
    </SettingsPage>
);

export default Vacation;
