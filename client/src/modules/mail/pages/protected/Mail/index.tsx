import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/modules/auth/store/auth';
import { mailPathFor } from '@/modules/auth/hooks/useAccountSwitch';

// /mail lleva al correo de la cuenta activa (/mail/u/:slot).
function MailIndex() {
    const activeSlot = useAuthStore((s) => s.activeSlot);
    return <Navigate to={mailPathFor(activeSlot ?? 0)} replace />;
}

export default MailIndex;
