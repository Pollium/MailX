import AddAccountDialog from '@/modules/auth/components/AddAccountDialog';
import ReauthDialog from '@/modules/auth/components/ReauthDialog';
import { useAccountDialog } from '@/modules/auth/store/accountDialog';
import { useAuthStore } from '@/modules/auth/store/auth';

const AccountDialog = () => {
    const mode = useAccountDialog((state) => state.mode);
    const close = useAccountDialog((state) => state.close);
    const accounts = useAuthStore((state) => state.accounts);

    if(mode === null) return null;
    if(mode.type === 'add') return <AddAccountDialog onClose={close} />;

    const account = accounts.find((open) => open.slot === mode.slot);
    return account === undefined ? null : <ReauthDialog key={account.slot} account={account} onClose={close} />;
};

export default AccountDialog;
