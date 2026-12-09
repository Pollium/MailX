import MeState from '@/modules/settings/components/MeState';
import ProfileForm from '@/modules/settings/components/ProfileForm';
import SettingsPage from '@/modules/settings/components/SettingsPage';
import Face from '@/shared/components/ui/Face';
import Meter from '@/shared/components/ui/Meter';
import Property from '@/shared/components/ui/Property';
import { useSession } from '@/shared/hooks/routing/useSession';
import { localPart, ROLE_LABEL } from '@/shared/utils/account';
import { formatBytes } from '@/shared/utils/format';

const Profile = () => {
    const { user } = useSession();

    return (
        <SettingsPage title='Perfil' note='Tu cuenta y lo que ocupa.'>
            <MeState>
                {(me) => (
                    <>
                        <div className='flex items-center gap-3'>
                            <Face name={me.displayedName ?? localPart(me.email)} size={36} />
                            <div className='flex min-w-0 flex-col'>
                                <span className='truncate text-base font-medium'>{me.displayedName ?? localPart(me.email)}</span>
                                <span className='truncate text-xs text-muted'>{me.email}</span>
                            </div>
                        </div>
                        <div className='flex flex-col gap-0.5'>
                            {user === null ? null : <Property label='Rol'>{ROLE_LABEL[user.role]}</Property>}
                            <Property label='Almacenamiento'>
                                <span className='flex w-full max-w-xs flex-col gap-1.5'>
                                    <span className='tabular-nums'>{formatBytes(me.quotaBytesUsed)} de {formatBytes(me.quotaBytes, { zeroAs: 'sin límite' })}</span>
                                    {me.quotaBytes > 0 ? <Meter used={me.quotaBytesUsed} total={me.quotaBytes} label='Almacenamiento usado' /> : null}
                                </span>
                            </Property>
                        </div>
                        <ProfileForm me={me} />
                    </>
                )}
            </MeState>
        </SettingsPage>
    );
};

export default Profile;
