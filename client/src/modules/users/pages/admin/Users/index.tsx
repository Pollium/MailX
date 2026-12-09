import UserDialog from '@/modules/users/components/UserDialog';
import UserPeek from '@/modules/users/components/UserPeek';
import UserRow from '@/modules/users/components/UserRow';
import Page from '@/shared/components/layout/Page';
import ConfirmDialog from '@/shared/components/overlay/ConfirmDialog';
import Band from '@/shared/components/ui/Band';
import Bar from '@/shared/components/ui/Bar';
import Crumb from '@/shared/components/ui/Crumb';
import ListState from '@/shared/components/ui/ListState';
import SearchBox from '@/shared/components/ui/SearchBox';
import Tool from '@/shared/components/ui/Tool';
import { userCopy } from '@/modules/users/i18n/errors';
import { User, userRoutes } from '@/modules/users/contracts/user';
import { notify } from '@/shared/services/toast';
import { groupBy } from '@/shared/utils/group';
import { domainOf } from '@/shared/utils/account';
import { useMutation } from '@pollium/readable-react/query/useMutation';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { Plus, Users as UsersIcon } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

type Editing = { user: User | null } | null;

const Users = () => {
    const list = useQuery(userRoutes.list);
    const remove = useMutation(userRoutes.remove);
    const [params, setParams] = useSearchParams();
    const [text, setText] = useState('');
    const [editing, setEditing] = useState<Editing>(null);
    const [doomed, setDoomed] = useState<User | null>(null);
    const peekEmail = params.get('peek');
    const peeked = list.data?.find((user) => user.email === peekEmail);

    const confirmRemove = async (user: User) => {
        try{
            await remove.run({ path: { email: user.email } });
            notify.success(`Borraste ${user.email}.`);
            setDoomed(null);
            if(user.email === peekEmail) setParams({});
        }catch(error: unknown){
            notify.failure(error, userCopy);
        }
    };

    return (
        <div className='flex min-h-0 flex-1'>
            <Page
                bar={(
                    <Bar actions={(
                        <>
                            <SearchBox value={text} onChange={setText} placeholder='Buscar usuarios' />
                            <Tool icon={Plus} label='Nuevo usuario' tone='outline' onPress={() => setEditing({ user: null })} />
                        </>
                    )}>
                        <Crumb icon={UsersIcon} label='Usuarios' count={list.data?.length} />
                    </Bar>
                )}
            >
                <ListState query={list} empty='Aún no hay usuarios.' text={text} fieldsOf={(user) => [user.email, user.displayedName, user.comment]} copy={userCopy}>
                    {(users) => groupBy(users, (user) => domainOf(user.email)).map(([domain, members]) => (
                        <div key={domain}>
                            <Band count={members.length}>{domain}</Band>
                            {members.map((user) => (
                                <UserRow
                                    key={user.email}
                                    user={user}
                                    isOpen={user.email === peekEmail}
                                    onOpen={() => setParams({ peek: user.email })}
                                    onEdit={() => setEditing({ user })}
                                    onRemove={() => setDoomed(user)}
                                />
                            ))}
                        </div>
                    ))}
                </ListState>
            </Page>

            {peeked === undefined ? null : <UserPeek user={peeked} onEdit={() => setEditing({ user: peeked })} onClose={() => setParams({})} />}

            {editing === null ? null : <UserDialog user={editing.user} onClose={() => setEditing(null)} />}

            <ConfirmDialog
                isOpen={doomed !== null}
                title='Borrar usuario'
                confirmLabel='Borrar'
                isBusy={remove.loading}
                onConfirm={() => doomed !== null && void confirmRemove(doomed)}
                onClose={() => setDoomed(null)}
            >
                Se borrará {doomed?.email} con todo su correo. No se puede deshacer.
            </ConfirmDialog>
        </div>
    );
};

export default Users;
