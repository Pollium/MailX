import { useSession } from '@/shared/hooks/routing/useSession';
import { Navigate } from 'react-router-dom';

const HomeRedirect = () => {
    const { hasPanelAccess } = useSession();

    return <Navigate to={hasPanelAccess ? '/dashboard' : '/mail'} replace />;
};

export default HomeRedirect;
