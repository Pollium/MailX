import Failure from '@/shared/components/ui/Failure';
import { MySettings, meRoutes } from '@/modules/settings/contracts/settings';
import { Spinner } from '@heroui/react';
import { useQuery } from '@pollium/readable-react/query/useQuery';
import { QueryState } from '@pollium/readable-react/states/QueryState';
import { ReactNode } from 'react';

const MeState = ({ children }: { children: (me: MySettings) => ReactNode }) => {
    const me = useQuery(meRoutes.get);

    return (
        <QueryState
            query={me}
            loading={<div className='grid h-32 place-items-center'><Spinner size='sm' /></div>}
            failed={(error, retry) => <Failure error={error} onRetry={retry} />}
        >
            {children}
        </QueryState>
    );
};

export default MeState;
