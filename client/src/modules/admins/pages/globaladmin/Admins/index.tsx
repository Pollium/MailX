import AdminRow from '@/modules/admins/components/AdminRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Band from '@/shared/components/ui/Band';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { userCopy } from '@/modules/users/i18n/errors';
import { User, userRoutes } from '@/modules/users/contracts/user';
import { useSession } from '@/shared/hooks/routing/useSession';
import { notify } from '@/shared/services/toast';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';

const Admins = () => {
    const { user: me } = useSession();
    const { refetch } = useAuthActions();
    const list = useQuery(userRoutes.list);
    const setAdmin = useMutation(userRoutes.setAdmin);
    const [text, setText] = useState('');
    const [leaving, setLeaving] = useState<User | null>(null);

    const change = async (user: User, isAdmin: boolean) => {
        try{
            await setAdmin.run({ path: { email: user.email }, body: { globalAdmin: isAdmin } });
            notify.success(isAdmin ? `${user.email} ya administra el servidor.` : `${user.email} ya no administra el servidor.`);
            setLeaving(null);
            if(!isAdmin && user.email === me?.email) await refetch();
        }catch(error: unknown){
            notify.failure(error, userCopy);
        }
    };

    const ask = (user: User, isAdmin: boolean) => {
        if(!isAdmin && user.email === me?.email) return setLeaving(user);
        void change(user, isAdmin);
    };

    const rowsOf = (users: User[]) => users.map((user) => (
        <AdminRow key={user.email} user={user} isSelf={user.email === me?.email} isBusy={setAdmin.loading} onChange={(isAdmin) => ask(user, isAdmin)} />
    ));

    return (
        <Page
            bar={(
                <Bar actions={<SearchBox value={text} onChange={setText} placeholder='Buscar usuarios' />}>
                    <Crumb icon={ShieldCheck} label='Administradores' count={list.data?.filter((user) => user.globalAdmin).length} />
                </Bar>
            )}
        >
            <ListState query={list} empty='Aún no hay usuarios.' text={text} fieldsOf={(user) => [user.email, user.displayedName]} copy={userCopy}>
                {(users) => {
                    const admins = users.filter((user) => user.globalAdmin);
                    const others = users.filter((user) => !user.globalAdmin);

                    return (
                        <>
                            <Band count={admins.length}>Administran el servidor</Band>
                            {rowsOf(admins)}
                            <Band count={others.length}>Resto de usuarios</Band>
                            {rowsOf(others)}
                        </>
                    );
                }}
            </ListState>

            <ConfirmDialog
                isOpen={leaving !== null}
                title='Dejar de administrar'
                confirmLabel='Quitarme'
                isBusy={setAdmin.loading}
                onConfirm={() => leaving !== null && void change(leaving, false)}
                onClose={() => setLeaving(null)}
            >
                Perderás el acceso a la administración del servidor ahora mismo. Otro administrador tendría que devolvértelo.
            </ConfirmDialog>
        </Page>
    );
};

export default Admins;
