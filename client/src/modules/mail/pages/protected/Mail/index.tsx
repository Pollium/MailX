import { mailPathFor } from '@/modules/auth/hooks/useAccountSwitch';
import { useAuthStore } from '@/modules/auth/store/auth';
import { Navigate } from 'react-router-dom';

const Mail = () => {
    const activeSlot = useAuthStore((state) => state.activeSlot);

    return <Navigate to={mailPathFor(activeSlot ?? 0)} replace />;
};

export default Mail;
